import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import type { StagesBody } from '../schemas/deal.schema.js'
import * as pipelineService from '../services/pipeline.service.js'

export async function getStages(req: Request, res: Response) {
  res.json({ stages: await pipelineService.getStages(currentTenant(req).organizationId) })
}

export async function replaceStages(req: Request, res: Response) {
  res.json({ stages: await pipelineService.replaceStages(currentTenant(req), req.body as StagesBody) })
}
