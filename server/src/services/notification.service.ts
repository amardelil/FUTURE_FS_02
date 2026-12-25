import type { Types } from 'mongoose'
import type { NotificationKind, NotificationRefType } from '../constants.js'
import type { Tenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import { AppError } from '../utils/AppError.js'
import { oid } from '../utils/objectId.js'

const dup = (e: unknown) => Boolean(e && typeof e === 'object' && 'code' in e && (e as { code?: number }).code === 11000)
export interface NotifyInput { kind: NotificationKind; subject: string; refType: NotificationRefType; refId: Types.ObjectId; dedupeKey?: string }

export async function notify(tenant: Tenant, recipientId: string, input: NotifyInput) {
  if (recipientId === tenant.userId) return
  const repos = repositoriesFor(tenant.organizationId)
  const actor = await repos.users.findById(tenant.userId).select('name')
  try {
    await repos.notifications.create({
      userId: oid(recipientId), kind: input.kind, subject: input.subject.slice(0, 200),
      actorName: actor?.name ?? '', refType: input.refType, refId: input.refId,
      ...(input.dedupeKey ? { dedupeKey: input.dedupeKey } : {}),
    })
  } catch (e) { if (!dup(e)) throw e }
}

interface Wanted {
  key: string
  kind: NotificationKind
  subject: string
  refType: NotificationRefType
  refId: Types.ObjectId
}

async function syncOverdue(tenant: Tenant) {
  const repos = repositoriesFor(tenant.organizationId)
  const me = oid(tenant.userId)
  const now = new Date()
  const [tasks, followUps] = await Promise.all([
    repos.tasks.find({ owner: me, completedAt: null, dueAt: { $lt: now } }).sort({ dueAt: -1 }).limit(50),
    repos.followUps.find({ owner: me, completed: false, scheduledAt: { $lt: now } }).sort({ scheduledAt: -1 }).limit(50),
  ])
  const leadIds = [...new Set(followUps.map((f) => String(f.leadId)))]
  const leads = leadIds.length ? await repos.leads.find({ _id: { $in: leadIds } }).select('name') : []
  const names = new Map(leads.map((l) => [String(l._id), l.name]))
  const wanted: Wanted[] = [
    ...tasks.map((t) => ({ key: `task_overdue:${t.id}:${t.dueAt.getTime()}`, kind: 'task_overdue' as const, subject: t.title, refType: 'task' as const, refId: t._id })),
    ...followUps.map((f) => ({ key: `followup_overdue:${f.id}:${f.scheduledAt.getTime()}`, kind: 'followup_overdue' as const, subject: names.get(String(f.leadId)) ?? '', refType: 'followup' as const, refId: f._id })),
  ]
  if (!wanted.length) return
  const existing = await repos.notifications.find({ userId: me, dedupeKey: { $in: wanted.map((w) => w.key) } }).select('dedupeKey')
  const have = new Set(existing.map((x) => x.dedupeKey))
  for (const w of wanted.filter((x) => !have.has(x.key))) {
    try {
      await repos.notifications.create({ userId: me, kind: w.kind, subject: w.subject.slice(0, 200), actorName: '', refType: w.refType, refId: w.refId, dedupeKey: w.key })
    } catch (e) { if (!dup(e)) throw e }
  }
}

export async function listNotifications(tenant: Tenant, unreadOnly: boolean, limit: number) {
  await syncOverdue(tenant)
  const { notifications } = repositoriesFor(tenant.organizationId)
  const mine = { userId: oid(tenant.userId) }
  const [data, unread] = await Promise.all([
    notifications.find({ ...mine, ...(unreadOnly ? { readAt: null } : {}) }).sort({ createdAt: -1 }).limit(limit),
    notifications.count({ ...mine, readAt: null }),
  ])
  return { data, unread }
}
export async function markRead(tenant: Tenant, id: string) {
  const { notifications } = repositoriesFor(tenant.organizationId)
  const item = await notifications.findOne({ _id: id, userId: oid(tenant.userId) })
  if (!item) throw new AppError(404, 'Notification not found.')
  if (!item.readAt) { item.readAt = new Date(); await item.save() }
}
export async function markAllRead(tenant: Tenant) {
  const { notifications } = repositoriesFor(tenant.organizationId)
  await notifications.updateMany({ userId: oid(tenant.userId), readAt: null }, { readAt: new Date() })
}
