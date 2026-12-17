import type { Request, Response } from 'express'
import { currentTenant } from '../middleware/tenant.js'
import type { InviteInput, MemberQuery, MemberUpdate } from '../schemas/team.schema.js'
import * as teamService from '../services/team.service.js'

export async function listMembers(req: Request, res: Response) {
  const { page, limit } = res.locals.query as MemberQuery
  res.json(await teamService.listMembers(currentTenant(req), page, limit))
}

export async function listInvites(req: Request, res: Response) {
  res.json({ data: await teamService.listInvites(currentTenant(req)) })
}

export async function createInvite(req: Request, res: Response) {
  res.status(201).json(await teamService.createInvite(currentTenant(req), req.body as InviteInput))
}

export async function resendInvite(req: Request, res: Response) {
  res.json(await teamService.resendInvite(currentTenant(req), String(req.params.id)))
}

export async function revokeInvite(req: Request, res: Response) {
  await teamService.revokeInvite(currentTenant(req), String(req.params.id))
  res.status(204).end()
}

export async function updateMember(req: Request, res: Response) {
  const member = await teamService.updateMember(currentTenant(req), String(req.params.id), req.body as MemberUpdate)
  res.json({ member })
}