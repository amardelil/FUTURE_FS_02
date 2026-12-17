import { Router } from 'express'
import { createFollowUp, deleteFollowUp, listFollowUps, updateFollowUp } from '../controllers/followUp.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { followUpBodySchema, followUpQuerySchema, followUpUpdateSchema } from '../schemas/followUp.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const followUpRoutes = Router()

followUpRoutes.get('/', requirePermission('followup:view'), validate(followUpQuerySchema, 'query'), asyncHandler(listFollowUps))
followUpRoutes.post('/', requirePermission('followup:create'), validate(followUpBodySchema), asyncHandler(createFollowUp))
followUpRoutes.patch('/:id', requirePermission('followup:edit'), validate(followUpUpdateSchema), asyncHandler(updateFollowUp))
followUpRoutes.delete('/:id', requirePermission('followup:delete'), asyncHandler(deleteFollowUp))