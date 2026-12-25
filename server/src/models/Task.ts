import { Schema, model } from 'mongoose'
import { PRIORITIES } from '../constants.js'
import { jsonOptions } from './transform.js'

const taskSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    notes: { type: String, default: '', maxlength: 500 },
    dueAt: { type: Date, required: true },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    completedAt: { type: Date, default: null },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    dealId: { type: Schema.Types.ObjectId, ref: 'Deal' },
  },
  { timestamps: true, toJSON: jsonOptions },
)
taskSchema.index({ organizationId: 1, owner: 1, completedAt: 1, dueAt: 1 })
taskSchema.index({ organizationId: 1, completedAt: 1, dueAt: 1 })
taskSchema.index({ organizationId: 1, customerId: 1, createdAt: -1 })
taskSchema.index({ organizationId: 1, dealId: 1, createdAt: -1 })
export const Task = model('Task', taskSchema)
