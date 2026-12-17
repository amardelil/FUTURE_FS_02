import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import type { FollowUpBody, FollowUpQuery, FollowUpUpdate } from '../schemas/followUp.schema.js'
import { logActivity } from '../services/activity.js'
import { AppError } from '../utils/AppError.js'
import { oid } from '../utils/objectId.js'

export async function listFollowUps(req: Request, res: Response) {
  const { followUps } = repositoriesFor(currentTenant(req).organizationId)
  const { status, leadId } = res.locals.query as FollowUpQuery
  const now = new Date()

  const byStatus =
    status === 'completed' ? { completed: true }
    : status === 'upcoming' ? { completed: false, scheduledAt: { $gte: now } }
    : status === 'overdue' ? { completed: false, scheduledAt: { $lt: now } }
    : {}

  const data = await followUps.find({ ...(leadId ? { leadId: oid(leadId) } : {}), ...byStatus }).sort({ scheduledAt: 1 })
  res.json({ data })
}

export async function createFollowUp(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const repos = repositoriesFor(tenant.organizationId)
  const body = req.body as FollowUpBody

  const lead = await repos.leads.findById(body.leadId)
  if (!lead) throw new AppError(404, 'Lead not found.')

  const followUp = await repos.followUps.create({ ...body, leadId: lead._id, owner: oid(tenant.userId) })
  await logActivity(tenant, lead._id, 'followup_scheduled', `Follow-up scheduled with ${lead.name}`)
  res.status(201).json({ followUp })
}

export async function updateFollowUp(req: Request, res: Response) {
  const { followUps } = repositoriesFor(currentTenant(req).organizationId)
  const followUp = await followUps.updateById(String(req.params.id), req.body as FollowUpUpdate)
  if (!followUp) throw new AppError(404, 'Follow-up not found.')
  res.json({ followUp })
}

export async function deleteFollowUp(req: Request, res: Response) {
  const { followUps } = repositoriesFor(currentTenant(req).organizationId)
  const removed = await followUps.deleteById(String(req.params.id))
  if (!removed) throw new AppError(404, 'Follow-up not found.')
  res.status(204).end()
}