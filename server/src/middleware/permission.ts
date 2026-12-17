import type { RequestHandler } from 'express'
import { can, type Permission } from '../permissions.js'
import { AppError } from '../utils/AppError.js'

export const requirePermission =
  (permission: Permission): RequestHandler =>
  (req, _res, next) => {
    if (!can(req.orgRole, permission)) {
      next(new AppError(403, 'You do not have permission to do that.'))
      return
    }
    next()
  }