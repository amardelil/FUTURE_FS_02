import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import type { FollowUpBody, FollowUpQuery, FollowUpUpdate } from '../schemas/followUp.schema.js'
import { ownerScope } from '../services/access.js'
import { logActivity } from '../services/activity.js'
import { AppError } from '../utils/AppError.js'
import { oid } from '../utils/objectId.js'

const notFound = () => new AppError(404, 'Follow-up not found.')

export async function listFollowUps(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { followUps } = repositoriesFor(tenant.organizationId)
  const { status, leadId } = res.locals.query as FollowUpQuery
  const now = new Date()

  const byStatus =
    status === 'completed' ? { completed: true }
    : status === 'upcoming' ? { completed: false, scheduledAt: { $gte: now } }
    : status === 'overdue' ? { completed: false, scheduledAt: { $lt: now } }
    : {}

  const data = await followUps
    .find({ ...ownerScope(tenant), ...(leadId ? { leadId: oid(leadId) } : {}), ...byStatus })
    .sort({ scheduledAt: 1 })
  res.json({ data })
}

export async function createFollowUp(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const repos = repositoriesFor(tenant.organizationId)
  const body = req.body as FollowUpBody

  const lead = await repos.leads.findOne({ _id: body.leadId, ...ownerScope(tenant) })
  if (!lead) throw new AppError(404, 'Lead not found.')

  const followUp = await repos.followUps.create({ ...body, leadId: lead._id, owner: oid(tenant.userId) })
  await logActivity(tenant, lead._id, 'followup_scheduled', `Follow-up scheduled with ${lead.name}`)
  res.status(201).json({ followUp })
}

export async function updateFollowUp(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { followUps } = repositoriesFor(tenant.organizationId)
  const followUp = await followUps.findOne({ _id: String(req.params.id), ...ownerScope(tenant) })
  if (!followUp) throw notFound()

  followUp.set(req.body as FollowUpUpdate)
  await followUp.save()
  res.json({ followUp })
}

export async function deleteFollowUp(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { followUps } = repositoriesFor(tenant.organizationId)
  const followUp = await followUps.findOne({ _id: String(req.params.id), ...ownerScope(tenant) })
  if (!followUp) throw notFound()

  await followUp.deleteOne()
  res.status(204).end()
}