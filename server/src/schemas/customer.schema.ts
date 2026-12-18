import { z } from 'zod'
import { LEAD_SOURCES } from '../constants.js'
import { objectId } from './lead.schema.js'

const emailOrBlank = z
  .union([z.literal(''), z.string().trim().toLowerCase().email('Enter a valid email.').max(200)])
  .default('')

const phone = z
  .string()
  .trim()
  .max(40)
  .regex(/^$|^[+\d][\d\s().-]{6,}$/, 'Use digits, spaces, and an optional leading +.')
  .default('')

const contactSchema = z.object({
  name: z.string().trim().min(1, 'Enter the contactâ€™s name.').max(100),
  email: emailOrBlank,
  phone,
  title: z.string().trim().max(80).default(''),
})

const tagsSchema = z
  .array(z.string().trim().min(1).max(30))
  .max(20, 'Use 20 tags or fewer.')
  .default([])
  .transform((tags) => [...new Set(tags.map((t) => t.toLowerCase()))])

export const customerBodySchema = z.object({
  name: z.string().trim().min(2, 'Enter the customerâ€™s full name.').max(100),
  company: z.string().trim().max(120).default(''),
  email: emailOrBlank,
  phone,
  source: z.enum(LEAD_SOURCES).default('Website'),
  tags: tagsSchema,
  notes: z.string().max(1000, 'Keep notes under 1000 characters.').default(''),
  contacts: z.array(contactSchema).max(20, 'Use 20 contacts or fewer.').default([]),
})

export const customerQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  tag: z.string().trim().max(30).optional(),
  owner: objectId.optional(),
  sort: z.enum(['name', 'company', 'createdAt']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export const timelineQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export type CustomerBody = z.infer<typeof customerBodySchema>
export type CustomerQuery = z.infer<typeof customerQuerySchema>
export type TimelineQuery = z.infer<typeof timelineQuerySchema>