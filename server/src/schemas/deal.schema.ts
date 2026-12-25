import { z } from 'zod'
import { CURRENCIES, DEAL_STATUSES, DEFAULT_CURRENCY } from '../constants.js'
import { objectId } from './lead.schema.js'

const money = z
  .number({ error: 'Enter an amount.' })
  .min(0, 'Enter a value of 0 or more.')
  .max(1_000_000_000_000, 'That amount is too large.')
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Use at most 2 decimal places.')

export const dealBodySchema = z.object({
  customerId: objectId,
  title: z.string().trim().min(2, 'Enter a name for the deal.').max(120),
  value: money,
  currency: z.enum(CURRENCIES).default(DEFAULT_CURRENCY),
  stageKey: z.string().trim().min(1).max(40).optional(),
  expectedCloseDate: z.coerce.date().nullable().optional(),
  probability: z.number().int().min(0).max(100).optional(),
  notes: z.string().max(1000, 'Keep notes under 1000 characters.').default(''),
})

export const dealUpdateSchema = dealBodySchema.omit({ customerId: true, stageKey: true })

export const dealQuerySchema = z.object({
  status: z.enum(DEAL_STATUSES).optional(),
  stageKey: z.string().trim().max(40).optional(),
  customerId: objectId.optional(),
  owner: objectId.optional(),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['createdAt', 'value', 'expectedCloseDate', 'title', 'closedAt', 'position']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const boardQuerySchema = z.object({
  owner: objectId.optional(),
  q: z.string().trim().max(100).optional(),
  perStage: z.coerce.number().int().min(1).max(100).default(30),
})

export const moveSchema = z.object({
  stageKey: z.string().trim().min(1).max(40),
  afterId: objectId.nullable().optional(),
  beforeId: objectId.nullable().optional(),
})

export const closeSchema = z
  .object({
    outcome: z.enum(['won', 'lost']),
    reason: z.string().trim().max(200, 'Keep the reason under 200 characters.').default(''),
  })
  .refine((v) => v.outcome === 'won' || v.reason.length > 0, {
    path: ['reason'],
    message: 'Tell us why the deal was lost.',
  })

export const stagesSchema = z
  .object({
    stages: z
      .array(
        z.object({
          key: z.string().trim().min(1).max(40).optional(),
          name: z.string().trim().min(1, 'Give every stage a name.').max(40),
          probability: z.number().int().min(0).max(100),
        }),
      )
      .min(1, 'Keep at least one stage.')
      .max(10, 'Use 10 stages or fewer.'),
  })
  .superRefine((v, ctx) => {
    const names = v.stages.map((s) => s.name.toLowerCase())
    if (new Set(names).size !== names.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['stages'], message: 'Give each stage a different name.' })
    }
    const keys = v.stages.map((s) => s.key).filter((k): k is string => Boolean(k))
    if (new Set(keys).size !== keys.length) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['stages'], message: 'A stage appears twice.' })
    }
  })

export type DealBody = z.infer<typeof dealBodySchema>
export type DealUpdate = z.infer<typeof dealUpdateSchema>
export type DealQuery = z.infer<typeof dealQuerySchema>
export type BoardQuery = z.infer<typeof boardQuerySchema>
export type MoveBody = z.infer<typeof moveSchema>
export type CloseBody = z.infer<typeof closeSchema>
export type StagesBody = z.infer<typeof stagesSchema>
