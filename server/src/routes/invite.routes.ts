import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { accept, preview } from '../controllers/invite.controller.js'
import { env } from '../config/env.js'
import { validate } from '../middleware/validate.js'
import { acceptInviteSchema } from '../schemas/team.schema.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const inviteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: { message: 'Too many attempts. Try again in a few minutes.' },
})

export const inviteRoutes = Router()

inviteRoutes.get('/:token', inviteLimiter, asyncHandler(preview))
inviteRoutes.post('/accept', inviteLimiter, validate(acceptInviteSchema), asyncHandler(accept))