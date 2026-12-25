import type { Tenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import type { CustomerBody, CustomerQuery } from '../schemas/customer.schema.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex, oid } from '../utils/objectId.js'
import { ownerScope } from './access.js'
import { assertAssignee } from './assignment.service.js'
import { notify } from './notification.service.js'

const notFound = () => new AppError(404, 'Customer not found.')

/** Every customer query uses this: reps see only theirs, and deleted customers never show. */
const visible = (tenant: Tenant) => ({ ...ownerScope(tenant), deletedAt: null })

async function load(tenant: Tenant, id: string) {
  const { customers } = repositoriesFor(tenant.organizationId)
  const customer = await customers.findOne({ _id: id, ...visible(tenant) })
  if (!customer) throw notFound()
  return customer
}

export async function listCustomers(tenant: Tenant, query: CustomerQuery) {
  const { customers } = repositoriesFor(tenant.organizationId)
  const { q, tag, owner, sort, order, page, limit } = query
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null

  const clauses: Record<string, unknown>[] = [visible(tenant)]
  if (tag) clauses.push({ tags: tag.toLowerCase() })
  if (owner) clauses.push({ owner: oid(owner) })
  if (rx) clauses.push({ $or: [{ name: rx }, { email: rx }, { company: rx }, { tags: rx }] })

  // Intersect so a rep querying ?owner=someoneElse gets zero, not their own records.
  const filter = clauses.length === 1 ? clauses[0] : { $and: clauses }

  const [data, total] = await Promise.all([
    customers
      .find(filter)
      .sort({ [sort]: order === 'asc' ? 1 : -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    customers.count(filter),
  ])
  return { data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }
}

export const getCustomer = (tenant: Tenant, id: string) => load(tenant, id)

export async function createCustomer(tenant: Tenant, body: CustomerBody) {
  const { customers } = repositoriesFor(tenant.organizationId)
  return customers.create({ ...body, owner: oid(tenant.userId) } as never)
}

export async function updateCustomer(tenant: Tenant, id: string, body: CustomerBody) {
  const customer = await load(tenant, id)
  customer.set(body)
  await customer.save()
  return customer
}

export async function deleteCustomer(tenant: Tenant, id: string): Promise<void> {
  const customer = await load(tenant, id)
  const { deals } = repositoriesFor(tenant.organizationId)
  const open = await deals.count({ customerId: customer._id, status: 'open', deletedAt: null })
  if (open > 0) throw new AppError(409, `Close or delete this customer’s ${open} open deal(s) first.`)
  customer.deletedAt = new Date()
  await customer.save()
}

export async function assignCustomer(tenant: Tenant, id: string, ownerId: string) {
  const assignee = await assertAssignee(tenant, ownerId)
  const customer = await load(tenant, id)
  customer.owner = assignee._id
  await customer.save()
  await notify(tenant, String(assignee._id), { kind: 'customer_assigned', subject: customer.name, refType: 'customer', refId: customer._id })
  return customer
}

export async function listTags(tenant: Tenant) {
  const { customers } = repositoriesFor(tenant.organizationId)
  const rows = await customers.aggregate<{ _id: string; count: number }>([
    { $match: visible(tenant) },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $limit: 100 },
  ])
  return rows.map((r) => ({ tag: r._id, count: r.count }))
}

export async function getTimeline(tenant: Tenant, id: string, limit: number) {
  const customer = await load(tenant, id) // proves the caller may see this customer
  const { activities } = repositoriesFor(tenant.organizationId)
  return activities.find({ customerId: customer._id }).sort({ createdAt: -1 }).limit(limit)
}