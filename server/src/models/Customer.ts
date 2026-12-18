import { Schema, model } from 'mongoose'
import { LEAD_SOURCES } from '../constants.js'
import { jsonOptions } from './transform.js'

const contactSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, default: '', lowercase: true, trim: true, maxlength: 200 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    title: { type: String, default: '', trim: true, maxlength: 80 },
  },
  { _id: false },
)

const customerSchema = new Schema(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    company: { type: String, default: '', trim: true, maxlength: 120 },
    email: { type: String, default: '', lowercase: true, trim: true, maxlength: 200 },
    phone: { type: String, default: '', trim: true, maxlength: 40 },
    source: { type: String, enum: LEAD_SOURCES, default: 'Website' },
    tags: { type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }], default: [] },
    notes: { type: String, default: '', maxlength: 1000 },
    contacts: { type: [contactSchema], default: [] },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
)

customerSchema.index({ organizationId: 1, deletedAt: 1, createdAt: -1 })
customerSchema.index({ organizationId: 1, owner: 1, createdAt: -1 })
customerSchema.index({ organizationId: 1, tags: 1 })
customerSchema.index({ organizationId: 1, email: 1 })
// One customer per lead, enforced by the database even if two requests collide.
customerSchema.index(
  { organizationId: 1, leadId: 1 },
  { unique: true, partialFilterExpression: { leadId: { $type: 'objectId' } } },
)

export const Customer = model('Customer', customerSchema)