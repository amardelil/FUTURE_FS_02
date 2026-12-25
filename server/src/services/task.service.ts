import type { Types } from 'mongoose'
import type { Tenant } from '../middleware/tenant.js'
import { can } from '../permissions.js'
import { repositoriesFor, type TaskDoc } from '../repositories/index.js'
import type { CompleteBody, TaskBody, TaskQuery, TaskUpdate } from '../schemas/task.schema.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex, oid } from '../utils/objectId.js'
import { ownerScope } from './access.js'
import { recordEvent } from './activity.js'
import { assertAssignee } from './assignment.service.js'
import { notify } from './notification.service.js'

const DAY_MS = 86_400_000
const notFound = () => new AppError(404, 'Task not found.')
const visible = (tenant: Tenant) => ownerScope(tenant)

async function load(tenant: Tenant, id: string) {
  const { tasks } = repositoriesFor(tenant.organizationId)
  const task = await tasks.findOne({ _id: id, ...visible(tenant) })
  if (!task) throw notFound()
  return task
}
const unique = (values: (Types.ObjectId | null | undefined)[]) =>
  [...new Set(values.filter((v): v is Types.ObjectId => Boolean(v)).map(String))]

async function present(tenant: Tenant, docs: TaskDoc[]) {
  const { customers, deals } = repositoriesFor(tenant.organizationId)
  const customerIds = unique(docs.map((d) => d.customerId))
  const dealIds = unique(docs.map((d) => d.dealId))
  const [customerRows, dealRows] = await Promise.all([
    customerIds.length > 0 ? customers.find({ _id: { $in: customerIds } }).select('name') : [],
    dealIds.length > 0 ? deals.find({ _id: { $in: dealIds } }).select('title') : [],
  ])
  const customerNames = new Map(customerRows.map((c) => [String(c._id), c.name]))
  const dealTitles = new Map(dealRows.map((d) => [String(d._id), d.title]))
  const now = Date.now()
  return docs.map((d) => ({
    ...d.toJSON(),
    customerName: d.customerId ? (customerNames.get(String(d.customerId)) ?? '') : '',
    dealTitle: d.dealId ? (dealTitles.get(String(d.dealId)) ?? '') : '',
    overdue: !d.completedAt && d.dueAt.getTime() < now,
  }))
}
const one = async (tenant: Tenant, task: TaskDoc) => (await present(tenant, [task]))[0]

export async function listTasks(tenant: Tenant, query: TaskQuery) {
  const { tasks } = repositoriesFor(tenant.organizationId)
  const { status, owner, customerId, dealId, priority, q, sort, order, page, limit } = query
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null
  const now = new Date()
  const byStatus =
    status === 'open' ? { completedAt: null }
    : status === 'overdue' ? { completedAt: null, dueAt: { $lt: now } }
    : status === 'done' ? { completedAt: { $ne: null } }
    : {}
  const clauses: Record<string, unknown>[] = [visible(tenant)]
  if (Object.keys(byStatus).length) clauses.push(byStatus)
  if (owner) clauses.push({ owner: oid(owner) })
  if (customerId) clauses.push({ customerId: oid(customerId) })
  if (dealId) clauses.push({ dealId: oid(dealId) })
  if (priority) clauses.push({ priority })
  if (rx) clauses.push({ title: rx })
  const filter = clauses.length === 1 ? clauses[0] : { $and: clauses }
  const [docs, total] = await Promise.all([
    tasks.find(filter).sort({ [sort]: order === 'asc' ? 1 : -1, _id: -1 }).skip((page - 1) * limit).limit(limit),
    tasks.count(filter),
  ])
  return { data: await present(tenant, docs), meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }
}

export async function taskSummary(tenant: Tenant) {
  const { tasks } = repositoriesFor(tenant.organizationId)
  const scope = visible(tenant)
  const now = new Date()
  const [open, overdue, dueSoon] = await Promise.all([
    tasks.count({ ...scope, completedAt: null }),
    tasks.count({ ...scope, completedAt: null, dueAt: { $lt: now } }),
    tasks.count({ ...scope, completedAt: null, dueAt: { $gte: now, $lt: new Date(now.getTime() + 7 * DAY_MS) } }),
  ])
  return { open, overdue, dueSoon }
}

export async function createTask(tenant: Tenant, body: TaskBody) {
  const repos = repositoriesFor(tenant.organizationId)
  let customerId: Types.ObjectId | undefined
  let dealId: Types.ObjectId | undefined
  if (body.dealId) {
    const deal = await repos.deals.findOne({ _id: body.dealId, ...ownerScope(tenant), deletedAt: null })
    if (!deal) throw new AppError(404, 'Deal not found.')
    dealId = deal._id
    customerId = deal.customerId
  } else if (body.customerId) {
    const customer = await repos.customers.findOne({ _id: body.customerId, ...ownerScope(tenant), deletedAt: null })
    if (!customer) throw new AppError(404, 'Customer not found.')
    customerId = customer._id
  }
  let assigneeId = oid(tenant.userId)
  const assigningOther = body.assigneeId !== undefined && body.assigneeId !== tenant.userId
  if (body.assigneeId && assigningOther) {
    if (!can(tenant.role, 'task:assign')) throw new AppError(403, 'You cannot assign tasks to other people.')
    assigneeId = (await assertAssignee(tenant, body.assigneeId))._id
  }
  const task = await repos.tasks.create({
    owner: assigneeId, createdBy: oid(tenant.userId), title: body.title, notes: body.notes,
    dueAt: body.dueAt, priority: body.priority,
    ...(customerId ? { customerId } : {}), ...(dealId ? { dealId } : {}),
  })
  if (assigningOther) await notify(tenant, String(assigneeId), { kind: 'task_assigned', subject: task.title, refType: 'task', refId: task._id })
  return one(tenant, task)
}

export async function updateTask(tenant: Tenant, id: string, body: TaskUpdate) {
  const task = await load(tenant, id)
  task.set(body)
  await task.save()
  return one(tenant, task)
}
export async function completeTask(tenant: Tenant, id: string, body: CompleteBody) {
  const task = await load(tenant, id)
  const wasDone = Boolean(task.completedAt)
  task.completedAt = body.completed ? (task.completedAt ?? new Date()) : null
  await task.save()
  if (body.completed && !wasDone && (task.customerId || task.dealId)) {
    await recordEvent(tenant, { type: 'task_completed', customerId: task.customerId, dealId: task.dealId, description: `Task done: ${task.title}`, meta: { title: task.title } })
  }
  return one(tenant, task)
}
export async function assignTask(tenant: Tenant, id: string, ownerId: string) {
  const assignee = await assertAssignee(tenant, ownerId)
  const task = await load(tenant, id)
  task.owner = assignee._id
  await task.save()
  await notify(tenant, String(assignee._id), { kind: 'task_assigned', subject: task.title, refType: 'task', refId: task._id })
  return one(tenant, task)
}
export async function deleteTask(tenant: Tenant, id: string): Promise<void> {
  const task = await load(tenant, id)
  await task.deleteOne()
}
