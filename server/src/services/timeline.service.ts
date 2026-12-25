import type { Types } from 'mongoose'
import { MANUAL_ACTIVITY_TYPES } from '../constants.js'
import type { Tenant } from '../middleware/tenant.js'
import { can } from '../permissions.js'
import { repositoriesFor } from '../repositories/index.js'
import type { ActivityCreate } from '../schemas/activity.schema.js'
import { AppError } from '../utils/AppError.js'
import { ownerScope } from './access.js'
import { recordEvent } from './activity.js'

export async function logManualActivity(tenant: Tenant, body: ActivityCreate) {
  const repos = repositoriesFor(tenant.organizationId)
  let customerId: Types.ObjectId
  let dealId: Types.ObjectId | undefined

  if (body.dealId) {
    const deal = await repos.deals.findOne({ _id: body.dealId, ...ownerScope(tenant), deletedAt: null })
    if (!deal) throw new AppError(404, 'Deal not found.')
    dealId = deal._id
    customerId = deal.customerId
  } else {
    const customer = await repos.customers.findOne({ _id: String(body.customerId), ...ownerScope(tenant), deletedAt: null })
    if (!customer) throw new AppError(404, 'Customer not found.')
    customerId = customer._id
  }
  return recordEvent(tenant, { type: body.type, description: body.description, customerId, dealId })
}

export async function deleteManualActivity(tenant: Tenant, id: string): Promise<void> {
  const { activities } = repositoriesFor(tenant.organizationId)
  const entry = await activities.findById(id)
  if (!entry) throw new AppError(404, 'Entry not found.')
  if (!(MANUAL_ACTIVITY_TYPES as readonly string[]).includes(entry.type)) {
    throw new AppError(400, 'Only calls, meetings, emails, and notes can be deleted.')
  }
  const isAuthor = String(entry.owner) === tenant.userId
  if (!isAuthor && !can(tenant.role, 'activity:delete')) throw new AppError(403, 'You do not have permission to delete this entry.')
  await entry.deleteOne()
}
