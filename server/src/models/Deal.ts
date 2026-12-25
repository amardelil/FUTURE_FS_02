import { Schema, model } from 'mongoose'
import { CURRENCIES, DEAL_STATUSES, DEFAULT_CURRENCY } from '../constants.js'
import { jsonOptions } from './transform.js'

/** Expose money as a normal decimal while storing integer minor units. */
const dealJson = {
  ...jsonOptions,
  transform: (doc: unknown, ret: Record<string, unknown>) => {
    jsonOptions.transform(doc, ret)
    ret.value = Number(ret.valueMinor) / 100
    delete ret.valueMinor
    return ret
  },
}

const dealSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    valueMinor: { type: Number, required: true, min: 0, validate: Number.isInteger },
    currency: { type: String, enum: CURRENCIES, default: DEFAULT_CURRENCY },
    stageKey: { type: String, required: true },
    status: { type: String, enum: DEAL_STATUSES, default: 'open' },
    probability: { type: Number, min: 0, max: 100, default: 0 },
    position: { type: Number, default: 0 },
    expectedCloseDate: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    closeReason: { type: String, default: '', maxlength: 200 },
    notes: { type: String, default: '', maxlength: 1000 },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: dealJson },
)

dealSchema.index({ organizationId: 1, status: 1, stageKey: 1, position: 1 })
dealSchema.index({ organizationId: 1, customerId: 1, createdAt: -1 })
dealSchema.index({ organizationId: 1, owner: 1, status: 1 })
dealSchema.index({ organizationId: 1, deletedAt: 1, createdAt: -1 })
dealSchema.index({ organizationId: 1, expectedCloseDate: 1 })

export const Deal = model('Deal', dealSchema)
