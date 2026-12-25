import type { Request, Response } from 'express'
import { z } from 'zod'
import { LEGACY_ACTIVITY_TYPES } from '../constants.js'
import { currentTenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import type { ActivityCreate } from '../schemas/activity.schema.js'
import { objectId } from '../schemas/lead.schema.js'
import { ownerScope } from '../services/access.js'
import * as timelineService from '../services/timeline.service.js'
import { oid } from '../utils/objectId.js'

export const activityQuerySchema = z.object({
  leadId: objectId.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export async function listActivities(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { activities } = repositoriesFor(tenant.organizationId)
  const { leadId, limit } = res.locals.query as z.infer<typeof activityQuerySchema>
  const data = await activities
    .find({ ...ownerScope(tenant), type: { $in: [...LEGACY_ACTIVITY_TYPES] }, ...(leadId ? { leadId: oid(leadId) } : {}) })
    .sort({ createdAt: -1 })
    .limit(limit)
  res.json({ data })
}

export async function createActivity(req: Request, res: Response) {
  res.status(201).json({ activity: await timelineService.logManualActivity(currentTenant(req), req.body as ActivityCreate) })
}

export async function deleteActivity(req: Request, res: Response) {
  await timelineService.deleteManualActivity(currentTenant(req), String(req.params.id))
  res.status(204).end()
}
