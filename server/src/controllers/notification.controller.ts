import type { Request, Response } from 'express'
import { z } from 'zod'
import { currentTenant } from '../middleware/tenant.js'
import * as notificationService from '../services/notification.service.js'
export const notificationQuerySchema = z.object({
  unread: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(50).default(20),
})
export async function listNotifications(req: Request, res: Response) {
  const { unread, limit } = res.locals.query as z.infer<typeof notificationQuerySchema>
  res.json(await notificationService.listNotifications(currentTenant(req), unread, limit))
}
export async function markRead(req: Request, res: Response) { await notificationService.markRead(currentTenant(req), String(req.params.id)); res.status(204).end() }
export async function markAllRead(req: Request, res: Response) { await notificationService.markAllRead(currentTenant(req)); res.status(204).end() }
