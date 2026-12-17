import { Schema, model } from 'mongoose'
import { PRIORITIES } from '../constants.js'
import { jsonOptions } from './transform.js'

const followUpSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true },
    scheduledAt: { type: Date, required: true },
    notes: { type: String, default: '', maxlength: 500 },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: jsonOptions },
)

followUpSchema.index({ organizationId: 1, scheduledAt: 1 })
followUpSchema.index({ organizationId: 1, leadId: 1 })

export const FollowUp = model('FollowUp', followUpSchema)