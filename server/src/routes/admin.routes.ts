import { Router } from 'express'
import { deleteUser, listUsers, stats, userListQuery } from '../controllers/admin.controller.js'
import { validate } from '../middleware/validate.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const adminRoutes = Router()

adminRoutes.get('/stats', asyncHandler(stats))
adminRoutes.get('/users', validate(userListQuery, 'query'), asyncHandler(listUsers))
adminRoutes.delete('/users/:id', asyncHandler(deleteUser))