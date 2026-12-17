import type { Request, Response } from 'express'
import type { AcceptInviteInput } from '../schemas/team.schema.js'
import * as teamService from '../services/team.service.js'

export async function preview(req: Request, res: Response) {
  res.json(await teamService.getInvitePreview(String(req.params.token)))
}

export async function accept(req: Request, res: Response) {
  res.status(201).json(await teamService.acceptInvite(req.body as AcceptInviteInput))
}