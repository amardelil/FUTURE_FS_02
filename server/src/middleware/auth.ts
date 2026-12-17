import type { Request, RequestHandler } from 'express'
import type { OrgRole } from '../permissions.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { verifyToken } from '../utils/token.js'

export const requireAuth: RequestHandler = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) throw new AppError(401, 'Sign in to continue.')

  let userId: string
  try {
    userId = verifyToken(header.slice(7))
  } catch {
    throw new AppError(401, 'Your session has expired. Sign in again.')
  }

  const user = await User.findById(userId).select('organizationId orgRole isActive')
  if (!user) throw new AppError(401, 'Your session has expired. Sign in again.')
  if (user.isActive === false) throw new AppError(401, 'Your access has been turned off. Contact your administrator.')
  if (!user.organizationId) throw new AppError(403, 'Your account is still being set up. Try again shortly.')

  req.userId = userId
  req.organizationId = String(user.organizationId)
  req.orgRole = user.orgRole as OrgRole
  next()
})

export function currentUserId(req: Request): string {
  if (!req.userId) throw new AppError(401, 'Sign in to continue.')
  return req.userId
}