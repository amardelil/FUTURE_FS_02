import bcrypt from 'bcryptjs'
import { createHash, randomBytes } from 'node:crypto'
import { env } from '../config/env.js'
import type { Tenant } from '../middleware/tenant.js'
import { Invite } from '../models/Invite.js'
import { Organization } from '../models/Organization.js'
import { User } from '../models/User.js'
import { canAssign, type OrgRole } from '../permissions.js'
import { repositoriesFor } from '../repositories/index.js'
import type { AcceptInviteInput, InviteInput, MemberUpdate } from '../schemas/team.schema.js'
import { roleFor } from '../utils/admin.js'
import { AppError } from '../utils/AppError.js'
import { oid } from '../utils/objectId.js'
import { signToken } from '../utils/token.js'
import { sendEmail } from './email.js'

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000
const invalidInvite = () => new AppError(404, 'This invitation link is not valid or has expired.')

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

function issueToken() {
  const token = randomBytes(32).toString('base64url')
  return { token, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + INVITE_TTL_MS) }
}

const linkFor = (token: string) => `${env.CLIENT_ORIGIN.replace(/\/$/, '')}/#/invite/${token}`

async function deliver(tenant: Tenant, email: string, role: OrgRole, url: string): Promise<boolean> {
  const organization = await Organization.findById(tenant.organizationId).select('name')
  const result = await sendEmail({
    to: email,
    subject: `You are invited to join ${organization?.name ?? 'a team'} on CustomerFlow`,
    text: [
      `You have been invited to join ${organization?.name ?? 'a team'} on CustomerFlow as: ${role}.`,
      '',
      'Open this link to create your account:',
      url,
      '',
      'The link works once and expires in 7 days. If you did not expect this, ignore this email.',
    ].join('\n'),
  })
  return result.delivered
}

export async function listMembers(tenant: Tenant, page: number, limit: number) {
  const { users } = repositoriesFor(tenant.organizationId)
  const [data, total] = await Promise.all([
    users
      .find()
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    users.count(),
  ])
  return { data, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } }
}

export async function listInvites(tenant: Tenant) {
  const { invites } = repositoriesFor(tenant.organizationId)
  return invites.find({ acceptedAt: null, revokedAt: null }).sort({ createdAt: -1 }).limit(100)
}

export async function createInvite(tenant: Tenant, input: InviteInput) {
  const { email, role } = input
  if (!canAssign(tenant.role, role)) throw new AppError(403, 'You cannot invite someone to that role.')
  if (await User.exists({ email })) throw new AppError(409, 'Someone with this email already has an account.')

  const { invites } = repositoriesFor(tenant.organizationId)
  const now = new Date()
  const stale = await invites.find({ email, acceptedAt: null, revokedAt: null })
  for (const old of stale) {
    old.revokedAt = now
    await old.save()
  }

  const { token, tokenHash, expiresAt } = issueToken()
  const invite = await invites.create({ email, role, tokenHash, expiresAt, invitedBy: oid(tenant.userId) })
  const inviteUrl = linkFor(token)
  return { invite, inviteUrl, emailSent: await deliver(tenant, email, role, inviteUrl) }
}

export async function resendInvite(tenant: Tenant, id: string) {
  const { invites } = repositoriesFor(tenant.organizationId)
  const invite = await invites.findOne({ _id: id, acceptedAt: null, revokedAt: null })
  if (!invite) throw new AppError(404, 'Invitation not found.')
  if (!canAssign(tenant.role, invite.role)) throw new AppError(403, 'You do not have permission to change this invitation.')

  const { token, tokenHash, expiresAt } = issueToken()
  invite.tokenHash = tokenHash
  invite.expiresAt = expiresAt
  await invite.save()

  const inviteUrl = linkFor(token)
  return { invite, inviteUrl, emailSent: await deliver(tenant, invite.email, invite.role, inviteUrl) }
}

export async function revokeInvite(tenant: Tenant, id: string): Promise<void> {
  const { invites } = repositoriesFor(tenant.organizationId)
  const invite = await invites.findOne({ _id: id, acceptedAt: null, revokedAt: null })
  if (!invite) throw new AppError(404, 'Invitation not found.')
  if (!canAssign(tenant.role, invite.role)) throw new AppError(403, 'You do not have permission to change this invitation.')

  invite.revokedAt = new Date()
  await invite.save()
}

export async function updateMember(tenant: Tenant, memberId: string, change: MemberUpdate) {
  if (memberId === tenant.userId) throw new AppError(400, 'You cannot change your own role or access.')

  const { users } = repositoriesFor(tenant.organizationId)
  const member = await users.findById(memberId)
  if (!member) throw new AppError(404, 'Team member not found.')

  // You can only change people below you, and only to roles below you. Owners are untouchable.
  if (!canAssign(tenant.role, member.orgRole as OrgRole)) throw new AppError(403, 'You do not have permission to change this person.')
  if (change.orgRole !== undefined) {
    if (!canAssign(tenant.role, change.orgRole)) throw new AppError(403, 'You cannot give someone that role.')
    member.orgRole = change.orgRole
  }
  if (change.isActive !== undefined) member.isActive = change.isActive

  await member.save()
  return member
}

async function findPendingInvite(token: string) {
  return Invite.findOne({ tokenHash: hashToken(token), acceptedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } })
}

export async function getInvitePreview(token: string) {
  const invite = await findPendingInvite(token)
  if (!invite) throw invalidInvite()
  const organization = await Organization.findById(invite.organizationId).select('name')
  return { email: invite.email, role: invite.role, organizationName: organization?.name ?? '' }
}

export async function acceptInvite(input: AcceptInviteInput) {
  // One atomic claim: of two simultaneous clicks, only one gets the invite.
  const invite = await Invite.findOneAndUpdate(
    { tokenHash: hashToken(input.token), acceptedAt: null, revokedAt: null, expiresAt: { $gt: new Date() } },
    { acceptedAt: new Date() },
  )
  if (!invite) throw invalidInvite()

  try {
    if (await User.exists({ email: invite.email })) throw new AppError(409, 'An account with this email already exists.')
    const user = await User.create({
      name: input.name,
      email: invite.email,
      passwordHash: await bcrypt.hash(input.password, 12),
      role: roleFor(invite.email),
      orgRole: invite.role,
      organizationId: invite.organizationId,
    })
    const organization = await Organization.findById(invite.organizationId)
    return { token: signToken(user.id), user, organization }
  } catch (err) {
    await Invite.updateOne({ _id: invite._id }, { acceptedAt: null }) // release the claim
    throw err
  }
}