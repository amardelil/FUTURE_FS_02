import type { Tenant } from '../middleware/tenant.js'
import { repositoriesFor, type LeadDoc } from '../repositories/index.js'
import { AppError } from '../utils/AppError.js'
import { ownerScope } from './access.js'
import { logActivity } from './activity.js'

const isDuplicateKey = (err: unknown) => (err as { code?: number }).code === 11000

/** The single code path that turns a lead into a customer. Safe to call twice. */
export async function convertLead(tenant: Tenant, lead: LeadDoc) {
  const repos = repositoriesFor(tenant.organizationId)

  if (lead.convertedCustomerId) {
    const existing = await repos.customers.findById(String(lead.convertedCustomerId))
    if (existing) return { lead, customer: existing, created: false }
  }

  let created = false
  let customer = await repos.customers.findOne({ leadId: lead._id })
  if (!customer) {
    try {
      customer = await repos.customers.create({
        owner: lead.owner,
        name: lead.name,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        source: lead.source,
        notes: lead.notes,
        leadId: lead._id,
      })
      created = true
    } catch (err) {
      if (!isDuplicateKey(err)) throw err
      customer = await repos.customers.findOne({ leadId: lead._id }) // another request won the race
    }
  }
  if (!customer) throw new AppError(500, 'Could not turn this lead into a customer. Try again.')

  lead.status = 'converted'
  lead.convertedAt = lead.convertedAt ?? new Date()
  lead.convertedCustomerId = customer._id
  await lead.save()

  if (created) await logActivity(tenant, lead._id, 'lead_converted', `${lead.name} converted to a customer`)
  // Link the whole lead history to the customer so the timeline tells the full story.
  await repos.activities.updateMany({ leadId: lead._id }, { customerId: customer._id })
  return { lead, customer, created }
}

export async function convertLeadById(tenant: Tenant, id: string) {
  const { leads } = repositoriesFor(tenant.organizationId)
  const lead = await leads.findOne({ _id: id, ...ownerScope(tenant) })
  if (!lead) throw new AppError(404, 'Lead not found.')
  return convertLead(tenant, lead)
}