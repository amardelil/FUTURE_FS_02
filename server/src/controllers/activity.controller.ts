import type { Request, Response } from 'express'
import { z } from 'zod'
import { currentTenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import { objectId } from '../schemas/lead.schema.js'
import { ownerScope } from '../services/access.js'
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
    .find({ ...ownerScope(tenant), ...(leadId ? { leadId: oid(leadId) } : {}) })
    .sort({ createdAt: -1 })
    .limit(limit)
  res.json({ data })
}