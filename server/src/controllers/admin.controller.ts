import type { Request, Response } from 'express'
import type { Types } from 'mongoose'
import { z } from 'zod'
import { currentUserId } from '../middleware/auth.js'
import { Activity } from '../models/Activity.js'
import { FollowUp } from '../models/FollowUp.js'
import { Invite } from '../models/Invite.js'
import { Notification } from '../models/Notification.js'
import { Task } from '../models/Task.js'
import { Lead } from '../models/Lead.js'
import { Organization } from '../models/Organization.js'
import { User } from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex } from '../utils/objectId.js'
import { Customer } from '../models/Customer.js'
import { Deal } from '../models/Deal.js'

export const userListQuery = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export async function stats(_req: Request, res: Response) {
  const weekAgo = new Date(Date.now() - 7 * 86_400_000)
  const [users, newUsersLast7Days, leads] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    Lead.countDocuments(),
  ])
  res.json({ users, newUsersLast7Days, leads })
}

export async function listUsers(_req: Request, res: Response) {
  const { q, page, limit } = res.locals.query as z.infer<typeof userListQuery>
  const rx = q ? new RegExp(escapeRegex(q), 'i') : null
  const filter = rx ? { $or: [{ name: rx }, { email: rx }] } : {}

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ])

  const counts = await Lead.aggregate<{ _id: Types.ObjectId; count: number }>([
    { $match: { owner: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$owner', count: { $sum: 1 } } },
  ])

  const data = users.map((u) => ({
    ...u.toJSON(),
    leadCount: counts.find((c) => c._id.equals(u._id))?.count ?? 0,
  }))
  res.json({ data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } })
}

export async function deleteUser(req: Request, res: Response) {
  const id = String(req.params.id)
  if (id === currentUserId(req)) throw new AppError(400, 'You can’t remove your own account.')

  const target = await User.findById(id).select('role orgRole organizationId')
  if (!target) throw new AppError(404, 'Account not found.')
  if (target.role === 'admin') throw new AppError(400, 'Admin accounts can’t be removed here.')

  const organizationId = target.organizationId

  if (target.orgRole === 'owner' && organizationId) {
    await Promise.all([
      Lead.deleteMany({ organizationId }),
      Customer.deleteMany({ organizationId }),
      Deal.deleteMany({ organizationId }),
      FollowUp.deleteMany({ organizationId }),
      Activity.deleteMany({ organizationId }),
      Invite.deleteMany({ organizationId }),
      Task.deleteMany({ organizationId }),
      Notification.deleteMany({ organizationId }),
      User.deleteMany({ organizationId }),
    ])
    await Organization.deleteOne({ _id: organizationId })
  } else {
    const owner = organizationId ? await User.findOne({ organizationId, orgRole: 'owner' }).select('_id') : null
    if (owner) {
      await Promise.all([
        Lead.updateMany({ owner: target._id }, { owner: owner._id }),
        Customer.updateMany({ owner: target._id }, { owner: owner._id }),
        Deal.updateMany({ owner: target._id }, { owner: owner._id }),
        FollowUp.updateMany({ owner: target._id }, { owner: owner._id }),
        Activity.updateMany({ owner: target._id }, { owner: owner._id }),
        Task.updateMany({ owner: target._id }, { owner: owner._id }),
        Notification.deleteMany({ userId: target._id }),      ])
    }
    await User.deleteOne({ _id: target._id })
  }
  res.status(204).end()
}
