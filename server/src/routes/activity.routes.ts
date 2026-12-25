import { Router } from 'express'
import { activityQuerySchema, createActivity, deleteActivity, listActivities } from '../controllers/activity.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { activityCreateSchema } from '../schemas/activity.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const activityRoutes = Router()

activityRoutes.get('/', requirePermission('activity:view'), validate(activityQuerySchema, 'query'), asyncHandler(listActivities))
activityRoutes.post('/', requirePermission('activity:create'), validate(activityCreateSchema), asyncHandler(createActivity))
activityRoutes.delete('/:id', requirePermission('activity:create'), asyncHandler(deleteActivity))
