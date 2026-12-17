import { Router } from 'express'
import { summary } from '../controllers/analytics.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const analyticsRoutes = Router()

analyticsRoutes.get('/summary', requirePermission('analytics:view'), asyncHandler(summary))