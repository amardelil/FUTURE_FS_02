import { Schema, model } from 'mongoose'
import { NOTIFICATION_KINDS, NOTIFICATION_REF_TYPES } from '../constants.js'
import { jsonOptions } from './transform.js'

const NINETY_DAYS = 60 * 60 * 24 * 90
const notificationSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    kind: { type: String, enum: NOTIFICATION_KINDS, required: true },
    subject: { type: String, default: '', maxlength: 200 },
    actorName: { type: String, default: '', maxlength: 80 },
    refType: { type: String, enum: NOTIFICATION_REF_TYPES, required: true },
    refId: { type: Schema.Types.ObjectId, required: true },
    dedupeKey: { type: String },
    readAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: jsonOptions },
)
notificationSchema.index({ organizationId: 1, userId: 1, readAt: 1, createdAt: -1 })
notificationSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } })
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: NINETY_DAYS })
export const Notification = model('Notification', notificationSchema)
