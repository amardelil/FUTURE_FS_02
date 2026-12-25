import type { Tenant } from '../middleware/tenant.js'
import { recordEvent } from './activity.js'
import { notify } from './notification.service.js'
import { repositoriesFor, type DealDoc, type Repositories } from '../repositories/index.js'
import type { BoardQuery, CloseBody, DealBody, DealQuery, DealUpdate, MoveBody } from '../schemas/deal.schema.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex, oid } from '../utils/objectId.js'
import { ownerScope } from './access.js'
import { assertAssignee } from './assignment.service.js'
import { POSITION_STEP, positionBetween } from './ordering.js'
import { getStages } from './pipeline.service.js'

const notFound = () => new AppError(404, 'Deal not found.')
const toMinor = (value: number) => Math.round(value * 100)
const money = (value: number, currency: string) => `${currency} ${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

/** Reps see only their own deals, and deleted deals never show. */
const visible = (tenant: Tenant) => ({ ...ownerScope(tenant), deletedAt: null })

async function load(tenant: Tenant, id: string) {
  const { deals } = repositoriesFor(tenant.organizationId)
  const deal = await deals.findOne({ _id: id, ...visible(tenant) })
  if (!deal) throw notFound()
  return deal
}

/** Adds the customer name in one extra query, instead of one query per deal. */
async function present(tenant: Tenant, docs: DealDoc[]) {
  const { customers } = repositoriesFor(tenant.organizationId)
  const ids = [...new Set(docs.map((d) => String(d.customerId)))]
  const rows = ids.length > 0 ? await customers.find({ _id: { $in: ids } }).select('name') : []
  const names = new Map(rows.map((c) => [String(c._id), c.name]))
  return docs.map((d) => ({ ...d.toJSON(), customerName: names.get(String(d.customerId)) ?? '' }))
}

async function one(tenant: Tenant, deal: DealDoc) {
  return (await present(tenant, [deal]))[0]
}

async function endPosition(repos: Repositories, stageKey: string): Promise<number> {
  const [last] = await repos.deals.find({ stageKey, status: 'open' }).sort({ position: -1 }).limit(1)
  return last?.position ?? 0
}

async function rebalance(repos: Repositories, stageKey: string): Promise<void> {
  const column = await repos.deals.find({ stageKey, status: 'open' }).sort({ position: 1, _id: 1 })
  let slot = 1
  for (const d of column) {
    d.position = slot * POSITION_STEP
    await d.save()
    slot += 1
  }
}

export async function listDeals(tenant: Tenant, query: DealQuery) {
  const { deals } = repositoriesFor(tenant.organizationId)
  const { status, stageKey, customerId, owner, q, sort, order, page, limit } = query
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null

  const base = {
    ...(status ? { status } : {}),
    ...(stageKey ? { stageKey } : {}),
    ...(customerId ? { customerId: oid(customerId) } : {}),
    ...(owner ? { owner: oid(owner) } : {}),
    ...(rx ? { title: rx } : {}), // last, so a query parameter can never widen a rep's scope
  }
  const filter = { $and: [visible(tenant), base] }
  const dir = order === 'asc' ? 1 : -1
  const sortBy = sort === 'value' ? 'valueMinor' : sort

  const [docs, total] = await Promise.all([
    deals
      .find(filter)
      .sort({ [sortBy]: dir, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    deals.count(filter),
  ])
  return { data: await present(tenant, docs), meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }
}

/** One column per stage: a page of open deals, plus the true count and totals from one aggregation. */
export async function getBoard(tenant: Tenant, query: BoardQuery) {
  const { deals } = repositoriesFor(tenant.organizationId)
  const { owner, q, perStage } = query
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null
  const stages = await getStages(tenant.organizationId)

  const base = {
    ...(owner ? { owner: oid(owner) } : {}),
    ...(rx ? { title: rx } : {}),
    ...visible(tenant),
    status: 'open' as const,
  }

  const [groups, lists] = await Promise.all([
    deals.aggregate<{ _id: { stage: string; currency: string }; count: number; valueMinor: number }>([
      { $match: base },
      { $group: { _id: { stage: '$stageKey', currency: '$currency' }, count: { $sum: 1 }, valueMinor: { $sum: '$valueMinor' } } },
    ]),
    Promise.all(stages.map((s) => deals.find({ ...base, stageKey: s.key }).sort({ position: 1, _id: 1 }).limit(perStage))),
  ])

  const columns = await Promise.all(
    stages.map(async (s, i) => {
      const mine = groups.filter((g) => g._id.stage === s.key)
      return {
        ...s,
        count: mine.reduce((n, g) => n + g.count, 0),
        totals: mine.map((g) => ({ currency: g._id.currency, value: g.valueMinor / 100 })),
        deals: await present(tenant, lists[i] ?? []),
      }
    }),
  )
  return { stages: columns }
}

export async function getDeal(tenant: Tenant, id: string) {
  return one(tenant, await load(tenant, id))
}

export async function createDeal(tenant: Tenant, body: DealBody) {
  const repos = repositoriesFor(tenant.organizationId)
  const customer = await repos.customers.findOne({ _id: body.customerId, ...ownerScope(tenant), deletedAt: null })
  if (!customer) throw new AppError(404, 'Customer not found.')
  const stages = await getStages(tenant.organizationId)
  const stage = body.stageKey ? stages.find((s) => s.key === body.stageKey) : stages[0]
  if (!stage) throw new AppError(400, 'Choose a valid stage.')
  const deal = await repos.deals.create({
    customerId: customer._id, owner: oid(tenant.userId), title: body.title, valueMinor: toMinor(body.value), currency: body.currency,
    stageKey: stage.key, status: 'open', probability: body.probability ?? stage.probability,
    position: (await endPosition(repos, stage.key)) + POSITION_STEP, expectedCloseDate: body.expectedCloseDate ?? undefined, notes: body.notes,
  })
  await recordEvent(tenant, { type: 'deal_created', customerId: customer._id, dealId: deal._id, description: `Deal "${deal.title}" was created (${money(body.value, body.currency)})`, meta: { title: deal.title, value: body.value, currency: body.currency } })
  return one(tenant, deal)
}
export async function updateDeal(tenant: Tenant, id: string, body: DealUpdate) {
  const deal = await load(tenant, id)
  deal.set({
    title: body.title,
    valueMinor: toMinor(body.value),
    currency: body.currency,
    expectedCloseDate: body.expectedCloseDate ?? null,
    notes: body.notes,
    ...(body.probability !== undefined && deal.status === 'open' ? { probability: body.probability } : {}),
  })
  await deal.save()
  return one(tenant, deal)
}

async function neighbour(tenant: Tenant, repos: Repositories, id: string | null | undefined, dealId: string, stageKey: string) {
  if (!id || id === dealId) return null
  const found = await repos.deals.findOne({ _id: id, stageKey, status: 'open', ...visible(tenant) })
  if (!found) throw new AppError(400, 'That spot is no longer available. Refresh and try again.')
  return found
}

export async function moveDeal(tenant: Tenant, id: string, move: MoveBody) {
  const repos = repositoriesFor(tenant.organizationId)
  const deal = await load(tenant, id)
  if (deal.status !== 'open') throw new AppError(409, 'Reopen this deal before moving it.')
  const stages = await getStages(tenant.organizationId)
  const stage = stages.find((s) => s.key === move.stageKey)
  if (!stage) throw new AppError(400, 'Choose a valid stage.')
  const place = async () => {
    const after = await neighbour(tenant, repos, move.afterId, id, stage.key)
    const before = await neighbour(tenant, repos, move.beforeId, id, stage.key)
    return positionBetween(after?.position ?? null, before?.position ?? null, await endPosition(repos, stage.key))
  }
  let position = await place()
  if (position === null) { await rebalance(repos, stage.key); position = await place() }
  if (position === null) throw new AppError(400, 'That order is not valid. Refresh and try again.')
  const fromKey = deal.stageKey
  if (fromKey !== stage.key) { deal.stageKey = stage.key; deal.probability = stage.probability }
  deal.position = position
  await deal.save()
  if (fromKey !== stage.key) {
    const fromName = stages.find((s) => s.key === fromKey)?.name ?? ''
    await recordEvent(tenant, { type: 'deal_stage_changed', customerId: deal.customerId, dealId: deal._id, description: `Deal "${deal.title}" moved from ${fromName} to ${stage.name}`, meta: { title: deal.title, from: fromName, to: stage.name } })
  }
  return one(tenant, deal)
}
export async function closeDeal(tenant: Tenant, id: string, body: CloseBody) {
  const deal = await load(tenant, id)
  if (deal.status !== 'open') throw new AppError(409, 'This deal is already closed.')
  deal.status = body.outcome; deal.probability = body.outcome === 'won' ? 100 : 0; deal.closedAt = new Date(); deal.closeReason = body.reason
  await deal.save()
  const value = deal.valueMinor / 100
  await recordEvent(tenant, { type: body.outcome === 'won' ? 'deal_won' : 'deal_lost', customerId: deal.customerId, dealId: deal._id, description: body.outcome === 'won' ? `Deal "${deal.title}" was won (${money(value, deal.currency)})` : `Deal "${deal.title}" was lost${body.reason ? `: ${body.reason}` : ''}`, meta: { title: deal.title, value, currency: deal.currency, reason: body.reason } })
  return one(tenant, deal)
}
export async function reopenDeal(tenant: Tenant, id: string) {
  const repos = repositoriesFor(tenant.organizationId)
  const deal = await load(tenant, id)
  if (deal.status === 'open') return one(tenant, deal)
  const stages = await getStages(tenant.organizationId)
  const stage = stages.find((s) => s.key === deal.stageKey) ?? stages[0]
  if (!stage) throw new AppError(500, 'No pipeline stages are set up.')
  deal.set({ status: 'open', closedAt: null, closeReason: '', stageKey: stage.key, probability: stage.probability, position: (await endPosition(repos, stage.key)) + POSITION_STEP })
  await deal.save()
  await recordEvent(tenant, { type: 'deal_reopened', customerId: deal.customerId, dealId: deal._id, description: `Deal "${deal.title}" was reopened`, meta: { title: deal.title } })
  return one(tenant, deal)
}
export async function assignDeal(tenant: Tenant, id: string, ownerId: string) {
  const assignee = await assertAssignee(tenant, ownerId)
  const deal = await load(tenant, id)
  deal.owner = assignee._id
  await deal.save()
  await notify(tenant, String(assignee._id), { kind: 'deal_assigned', subject: deal.title, refType: 'deal', refId: deal._id })
  return one(tenant, deal)
}
export async function deleteDeal(tenant: Tenant, id: string): Promise<void> {
  const deal = await load(tenant, id)
  deal.deletedAt = new Date()
  await deal.save()
}

export async function getDealTimeline(tenant: Tenant, id: string, limit: number) {
  const deal = await load(tenant, id)
  const { activities } = repositoriesFor(tenant.organizationId)
  return activities.find({ dealId: deal._id }).sort({ createdAt: -1 }).limit(limit)
}
