import type { Request } from 'express'
import type { OrgRole } from '../permissions.js'
import { AppError } from '../utils/AppError.js'

export interface Tenant {
  userId: string
  organizationId: string
  role: OrgRole
}

/** The only way controllers learn who is calling, which organization they belong to, and their role. */
export function currentTenant(req: Request): Tenant {
  if (!req.userId || !req.organizationId || !req.orgRole) throw new AppError(401, 'Sign in to continue.')
  return { userId: req.userId, organizationId: req.organizationId, role: req.orgRole }
}