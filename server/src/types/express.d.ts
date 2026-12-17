import type { OrgRole } from '../constants.js'

declare global {
  namespace Express {
    interface Request {
      userId?: string
      organizationId?: string
      orgRole?: OrgRole
    }
  }
}

export {}