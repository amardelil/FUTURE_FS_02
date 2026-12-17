import { Schema, model } from 'mongoose'
import { INVITE_ROLES } from '../permissions.js'
import { jsonOptions } from './transform.js'

const inviteSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200 },
    role: { type: String, enum: INVITE_ROLES, required: true },
    tokenHash: { type: String, required: true, unique: true },
    invitedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    expiresAt: { type: Date, required: true },
    acceptedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
)

inviteSchema.index({ organizationId: 1, createdAt: -1 })
inviteSchema.index({ organizationId: 1, email: 1 })

export const Invite = model('Invite', inviteSchema)