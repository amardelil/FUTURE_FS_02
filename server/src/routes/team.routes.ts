import { Router } from 'express'
import {
  createInvite, listInvites, listMembers, resendInvite, revokeInvite, updateMember,
} from '../controllers/team.controller.js'
import { requirePermission } from '../middleware/permission.js'
import { validate } from '../middleware/validate.js'
import { inviteBodySchema, memberQuerySchema, memberUpdateSchema } from '../schemas/team.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const teamRoutes = Router()

teamRoutes.get('/members', requirePermission('team:view'), validate(memberQuerySchema, 'query'), asyncHandler(listMembers))
teamRoutes.patch('/members/:id', requirePermission('team:manage'), validate(memberUpdateSchema), asyncHandler(updateMember))
teamRoutes.get('/invites', requirePermission('team:invite'), asyncHandler(listInvites))
teamRoutes.post('/invites', requirePermission('team:invite'), validate(inviteBodySchema), asyncHandler(createInvite))
teamRoutes.post('/invites/:id/resend', requirePermission('team:invite'), asyncHandler(resendInvite))
teamRoutes.delete('/invites/:id', requirePermission('team:invite'), asyncHandler(revokeInvite))