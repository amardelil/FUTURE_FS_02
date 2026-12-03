import type { RequestHandler } from 'express'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { currentUserId } from './auth.js'

export const requireAdmin: RequestHandler = asyncHandler(async (req, _res, next) => {
  const user = await User.findById(currentUserId(req)).select('role')
  if (user?.role !== 'admin') throw new AppError(403, 'You don’t have access to this page.')
  next()
})