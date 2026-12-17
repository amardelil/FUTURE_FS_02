import type { Types } from 'mongoose'
import type { Tenant } from '../middleware/tenant.js'
import { recordScope } from '../permissions.js'
import { oid } from '../utils/objectId.js'

export function ownerScope(tenant: Tenant): { owner?: Types.ObjectId } {
  return recordScope(tenant.role) === 'own' ? { owner: oid(tenant.userId) } : {}
}