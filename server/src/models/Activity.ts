import { Schema, model } from 'mongoose'
import { ACTIVITY_TYPES } from '../constants.js'
import { jsonOptions } from './transform.js'

const activitySchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    dealId: { type: Schema.Types.ObjectId, ref: 'Deal' },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    description: { type: String, required: true, maxlength: 1000 },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: jsonOptions },
)
activitySchema.index({ organizationId: 1, createdAt: -1 })
activitySchema.index({ organizationId: 1, leadId: 1, createdAt: -1 })
activitySchema.index({ organizationId: 1, customerId: 1, createdAt: -1 })
activitySchema.index({ organizationId: 1, dealId: 1, createdAt: -1 })
export const Activity = model('Activity', activitySchema)
