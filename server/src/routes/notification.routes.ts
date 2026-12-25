import { Router } from 'express'
import { listNotifications, markAllRead, markRead, notificationQuerySchema } from '../controllers/notification.controller.js'
import { validate } from '../middleware/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'
export const notificationRoutes = Router()
notificationRoutes.get('/', validate(notificationQuerySchema, 'query'), asyncHandler(listNotifications))
notificationRoutes.post('/read-all', asyncHandler(markAllRead))
notificationRoutes.patch('/:id/read', asyncHandler(markRead))
