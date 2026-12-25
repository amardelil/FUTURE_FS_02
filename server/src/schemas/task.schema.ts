import { z } from 'zod'
import { PRIORITIES } from '../constants.js'
import { objectId } from './lead.schema.js'

const dueAt = z.coerce.date({ error: 'Choose a due date.' })

export const taskBodySchema = z.object({
  title: z.string().trim().min(2, 'Write what needs to be done.').max(160),
  notes: z.string().max(500, 'Keep notes under 500 characters.').default(''),
  dueAt,
  priority: z.enum(PRIORITIES).default('medium'),
  customerId: objectId.optional(),
  dealId: objectId.optional(),
  assigneeId: objectId.optional(),
})
export const taskUpdateSchema = z.object({
  title: z.string().trim().min(2, 'Write what needs to be done.').max(160),
  notes: z.string().max(500, 'Keep notes under 500 characters.').default(''),
  dueAt,
  priority: z.enum(PRIORITIES).default('medium'),
})
export const taskQuerySchema = z.object({
  status: z.enum(['open', 'overdue', 'done', 'all']).default('open'),
  owner: objectId.optional(),
  customerId: objectId.optional(),
  dealId: objectId.optional(),
  priority: z.enum(PRIORITIES).optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['dueAt', 'createdAt', 'title', 'completedAt']).default('dueAt'),
  order: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})
export const completeSchema = z.object({ completed: z.boolean() })
export type TaskBody = z.infer<typeof taskBodySchema>
export type TaskUpdate = z.infer<typeof taskUpdateSchema>
export type TaskQuery = z.infer<typeof taskQuerySchema>
export type CompleteBody = z.infer<typeof completeSchema>
