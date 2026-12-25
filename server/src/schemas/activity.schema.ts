import { z } from 'zod'
import { MANUAL_ACTIVITY_TYPES } from '../constants.js'
import { objectId } from './lead.schema.js'

export const activityCreateSchema = z
  .object({
    type: z.enum(MANUAL_ACTIVITY_TYPES),
    description: z.string().trim().min(1, 'Write what happened.').max(1000, 'Keep it under 1000 characters.'),
    customerId: objectId.optional(),
    dealId: objectId.optional(),
  })
  .refine((v) => v.customerId !== undefined || v.dealId !== undefined, {
    path: ['customerId'],
    message: 'Choose a customer or a deal.',
  })

export type ActivityCreate = z.infer<typeof activityCreateSchema>
