import { Schema, model } from 'mongoose'
import { PLANS } from '../constants.js'
import { jsonOptions } from './transform.js'

const organizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    plan: { type: String, enum: PLANS, default: 'free' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  },
  { timestamps: true, toJSON: jsonOptions },
)

export const Organization = model('Organization', organizationSchema)