import type { Request } from 'express'
import { AppError } from '../utils/AppError.js'

export interface Tenant {
  userId: string
  organizationId: string
}

/** The only way controllers learn who is calling and which organization they belong to. */
export function currentTenant(req: Request): Tenant {
  if (!req.userId || !req.organizationId) throw new AppError(401, 'Sign in to continue.')
  return { userId: req.userId, organizationId: req.organizationId }
}