import type { Request, Response } from 'express'
import { currentTenant, type Tenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import type { BulkDeleteBody, BulkStatusBody, LeadBody, LeadQuery } from '../schemas/lead.schema.js'
import { ownerScope } from '../services/access.js'
import { logActivity, statusChangeEvent } from '../services/activity.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex, oid } from '../utils/objectId.js'

const notFound = () => new AppError(404, 'Lead not found.')

export async function listLeads(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads } = repositoriesFor(tenant.organizationId)
  const { q, status, source, sort, order, page, limit } = res.locals.query as LeadQuery
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null

  const filter = {
    ...ownerScope(tenant),
    ...(status ? { status } : {}),
    ...(source ? { source } : {}),
    ...(rx ? { $or: [{ name: rx }, { email: rx }, { company: rx }] } : {}),
  }

  const [data, total] = await Promise.all([
    leads
      .find(filter)
      .sort({ [sort]: order === 'asc' ? 1 : -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    leads.count(filter),
  ])
  res.json({ data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } })
}

export async function getLead(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads } = repositoriesFor(tenant.organizationId)
  const lead = await leads.findOne({ _id: String(req.params.id), ...ownerScope(tenant) })
  if (!lead) throw notFound()
  res.json({ lead })
}

export async function createLead(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads } = repositoriesFor(tenant.organizationId)
  const lead = await leads.create({ ...(req.body as LeadBody), owner: oid(tenant.userId) })
  await logActivity(tenant, lead._id, 'lead_created', `${lead.name} was added as a new lead`)
  res.status(201).json({ lead })
}

export async function updateLead(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads } = repositoriesFor(tenant.organizationId)
  const lead = await leads.findOne({ _id: String(req.params.id), ...ownerScope(tenant) })
  if (!lead) throw notFound()

  const previous = lead.status
  lead.set(req.body as LeadBody)
  await lead.save()

  const event = statusChangeEvent(lead, previous, lead.status)
  await logActivity(tenant, lead._id, event.type, event.description)
  res.json({ lead })
}

async function removeLeads(tenant: Tenant, ids: string[]): Promise<number> {
  const repos = repositoriesFor(tenant.organizationId)
  const owned = await repos.leads.find({ _id: { $in: ids }, ...ownerScope(tenant) }).select('_id')
  const leadIds = owned.map((l) => l._id)
  if (leadIds.length === 0) return 0
  await Promise.all([
    repos.followUps.deleteMany({ leadId: { $in: leadIds } }),
    repos.activities.deleteMany({ leadId: { $in: leadIds } }),
    repos.leads.deleteMany({ _id: { $in: leadIds } }),
  ])
  return leadIds.length
}

export async function deleteLead(req: Request, res: Response) {
  const count = await removeLeads(currentTenant(req), [String(req.params.id)])
  if (count === 0) throw notFound()
  res.status(204).end()
}

export async function bulkUpdateStatus(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads } = repositoriesFor(tenant.organizationId)
  const { ids, status } = req.body as BulkStatusBody
  const found = await leads.find({ _id: { $in: ids }, ...ownerScope(tenant) })

  for (const lead of found) {
    const previous = lead.status
    if (previous === status) continue
    lead.status = status
    await lead.save()
    const event = statusChangeEvent(lead, previous, status)
    await logActivity(tenant, lead._id, event.type, event.description)
  }
  res.json({ updated: found.length })
}

export async function bulkDelete(req: Request, res: Response) {
  const deleted = await removeLeads(currentTenant(req), (req.body as BulkDeleteBody).ids)
  res.json({ deleted })
}