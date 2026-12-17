import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import { repositoriesFor } from '../repositories/index.js'
import { ownerScope } from '../services/access.js'

interface Count<T> { _id: T; count: number }

export async function summary(req: Request, res: Response) {
  const tenant = currentTenant(req)
  const { leads, followUps } = repositoriesFor(tenant.organizationId)
  const scope = ownerScope(tenant)
  const now = new Date()
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1))

  const [byStatus, bySource, byMonth, overdueFollowUps] = await Promise.all([
    leads.aggregate<Count<string>>([{ $match: scope }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    leads.aggregate<Count<string>>([{ $match: scope }, { $group: { _id: '$source', count: { $sum: 1 } } }]),
    leads.aggregate<Count<{ y: number; m: number }>>([
      { $match: { ...scope, createdAt: { $gte: start } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    followUps.count({ ...scope, completed: false, scheduledAt: { $lt: now } }),
  ])

  const status = (s: string) => byStatus.find((x) => x._id === s)?.count ?? 0
  const total = byStatus.reduce((sum, x) => sum + x.count, 0)

  const monthly = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1))
    const hit = byMonth.find((x) => x._id.y === d.getUTCFullYear() && x._id.m === d.getUTCMonth() + 1)
    return { label: d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }), value: hit?.count ?? 0 }
  })

  res.json({
    totals: { total, new: status('new'), contacted: status('contacted'), converted: status('converted') },
    conversionRate: total ? (status('converted') / total) * 100 : 0,
    sources: bySource.map((x) => ({ label: x._id, value: x.count })).sort((a, b) => b.value - a.value),
    monthly,
    overdueFollowUps,
  })
}