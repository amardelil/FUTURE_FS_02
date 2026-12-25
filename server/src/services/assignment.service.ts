import type { Tenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import { AppError } from '../utils/AppError.js'
import { ownerScope } from './access.js'
import { logActivity } from './activity.js'
import { notify } from './notification.service.js'

/** The assignee must be an active member of the same organization. */
export async function assertAssignee(tenant: Tenant, ownerId: string) {
  const { users } = repositoriesFor(tenant.organizationId)
  const user = await users.findOne({ _id: ownerId, isActive: { $ne: false } })
  if (!user) throw new AppError(404, 'That person is not an active member of your team.')
  return user
}

export async function assignLead(tenant: Tenant, leadId: string, ownerId: string) {
  const assignee = await assertAssignee(tenant, ownerId)
  const { leads } = repositoriesFor(tenant.organizationId)
  const lead = await leads.findOne({ _id: leadId, ...ownerScope(tenant) })
  if (!lead) throw new AppError(404, 'Lead not found.')

  lead.owner = assignee._id
  await lead.save()
  await logActivity(tenant, lead._id, 'lead_updated', `${lead.name} was assigned to ${assignee.name}`, lead.convertedCustomerId)
  await notify(tenant, String(assignee._id), { kind: 'lead_assigned', subject: lead.name, refType: 'lead', refId: lead._id })
  return lead
}