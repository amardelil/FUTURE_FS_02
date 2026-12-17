import { Schema, model } from 'mongoose'
import { ORG_ROLES } from '../constants.js'
import { jsonOptions } from './transform.js'

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    orgRole: { type: String, enum: ORG_ROLES, default: 'rep' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: jsonOptions },
)

export const User = model('User', userSchema)