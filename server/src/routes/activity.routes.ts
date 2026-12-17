import { Router } from 'express'
import { activityQuerySchema, listActivities } from '../controllers/activity.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const activityRoutes = Router()

activityRoutes.get('/', requirePermission('activity:view'), validate(activityQuerySchema, 'query'), asyncHandler(listActivities))