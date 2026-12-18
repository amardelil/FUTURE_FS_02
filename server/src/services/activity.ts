import type { Types } from 'mongoose'
import type { ActivityType, LeadStatus } from '../constants.js'
import type { Tenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import { oid } from '../utils/objectId.js'

export const logActivity = (
  tenant: Tenant,
  leadId: Types.ObjectId,
  type: ActivityType,
  description: string,
  customerId?: Types.ObjectId | null,
) =>
  repositoriesFor(tenant.organizationId).activities.create({
    owner: oid(tenant.userId),
    leadId,
    type,
    description,
    ...(customerId ? { customerId } : {}),
  })

export function statusChangeEvent(
  lead: { name: string; company: string },
  from: LeadStatus,
  to: LeadStatus,
): { type: ActivityType; description: string } {
  if (from !== to && to === 'converted') return { type: 'lead_converted', description: `${lead.name} converted to a customer` }
  if (from !== to && to === 'contacted') return { type: 'lead_contacted', description: `Reached out to ${lead.name} at ${lead.company}` }
  return { type: 'lead_updated', description: `${lead.name}â€™s details were updated` }
}