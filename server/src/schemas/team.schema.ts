import { z } from 'zod'
import { INVITE_ROLES } from '../permissions.js'

export const inviteBodySchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email.').max(200),
  role: z.enum(INVITE_ROLES),
})

export const memberUpdateSchema = z
  .object({
    orgRole: z.enum(INVITE_ROLES).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((v) => v.orgRole !== undefined || v.isActive !== undefined, { message: 'Nothing to change.' })

export const memberQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export const acceptInviteSchema = z.object({
  token: z.string().min(20).max(100),
  name: z.string().trim().min(2, 'Enter your name.').max(80),
  password: z.string().min(8, 'Use at least 8 characters.').max(72, 'Use 72 characters or fewer.'),
})

export type InviteInput = z.infer<typeof inviteBodySchema>
export type MemberUpdate = z.infer<typeof memberUpdateSchema>
export type MemberQuery = z.infer<typeof memberQuerySchema>
export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>