import { Router } from 'express'
import { getStages, replaceStages } from '../controllers/pipeline.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { stagesSchema } from '../schemas/deal.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const pipelineRoutes = Router()

pipelineRoutes.get('/stages', requirePermission('deal:view'), asyncHandler(getStages))
pipelineRoutes.put('/stages', requirePermission('pipeline:manage'), validate(stagesSchema), asyncHandler(replaceStages))
