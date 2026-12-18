import { z } from 'zod'
import { objectId } from './lead.schema.js'

export const assignSchema = z.object({ ownerId: objectId })

export type AssignBody = z.infer<typeof assignSchema>