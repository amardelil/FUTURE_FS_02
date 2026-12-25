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

export interface EventInput {
  type: ActivityType
  description: string
  leadId?: Types.ObjectId | null
  customerId?: Types.ObjectId | null
  dealId?: Types.ObjectId | null
  meta?: Record<string, unknown>
}

export const recordEvent = (tenant: Tenant, event: EventInput) =>
  repositoriesFor(tenant.organizationId).activities.create({
    owner: oid(tenant.userId),
    type: event.type,
    description: event.description,
    ...(event.leadId ? { leadId: event.leadId } : {}),
    ...(event.customerId ? { customerId: event.customerId } : {}),
    ...(event.dealId ? { dealId: event.dealId } : {}),
    ...(event.meta ? { meta: event.meta } : {}),
  })

export function statusChangeEvent(
  lead: { name: string; company: string },
  from: LeadStatus,
  to: LeadStatus,
): { type: ActivityType; description: string } {
  if (from !== to && to === 'converted') return { type: 'lead_converted', description: `${lead.name} converted to a customer` }
  if (from !== to && to === 'contacted') return { type: 'lead_contacted', description: `Reached out to ${lead.name} at ${lead.company}` }
  return { type: 'lead_updated', description: `${lead.name}’s details were updated` }
}
