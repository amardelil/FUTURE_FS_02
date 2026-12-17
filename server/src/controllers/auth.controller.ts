import type { Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import type { LoginInput, RegisterInput } from '../schemas/auth.schema.js'
import * as authService from '../services/auth.service.js'

export async function register(req: Request, res: Response) {
  res.status(201).json(await authService.register(req.body as RegisterInput))
}

export async function login(req: Request, res: Response) {
  res.json(await authService.login(req.body as LoginInput))
}

export async function me(req: Request, res: Response) {
  res.json(await authService.profile(currentUserId(req)))
}