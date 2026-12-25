import { Schema, model } from 'mongoose'
import { PLANS } from '../constants.js'
import { defaultStages } from '../pipelineDefaults.js'
import { jsonOptions } from './transform.js'

const stageSchema = new Schema(
  {
    key: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 40 },
    probability: { type: Number, required: true, min: 0, max: 100 },
  },
  { _id: false },
)

const organizationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    plan: { type: String, enum: PLANS, default: 'free' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    pipelineStages: { type: [stageSchema], default: () => defaultStages() },
  },
  { timestamps: true, toJSON: jsonOptions },
)

export const Organization = model('Organization', organizationSchema)
