import mongoose from 'mongoose'
import { describe, expect, it } from 'vitest'
import { migration } from '../src/migrations/002-customers.js'

function database() {
  const db = mongoose.connection.db
  if (!db) throw new Error('No database connection')
  return db
}

describe('migration 002-customers-from-converted-leads', () => {
  it('creates customers for already converted leads, relinks history, and is safe to rerun', async () => {
    const db = database()
    const now = new Date()
    const organizationId = new mongoose.Types.ObjectId()
    const owner = new mongoose.Types.ObjectId()
    const converted = new mongoose.Types.ObjectId()
    const fresh = new mongoose.Types.ObjectId()

    await db.collection('leads').insertMany([
      { _id: converted, organizationId, owner, name: 'Won Lead', email: 'won@example.com', company: 'Co', status: 'converted', createdAt: now, updatedAt: now },
      { _id: fresh, organizationId, owner, name: 'Open Lead', email: 'open@example.com', company: 'Co', status: 'new', createdAt: now, updatedAt: now },
    ])
    await db.collection('activities').insertOne({ organizationId, owner, leadId: converted, type: 'lead_created', description: 'x', createdAt: now })

    expect(await migration.up(db)).toEqual({ customersLinked: 1, activitiesLinked: 1 })

    const customers = await db.collection('customers').find({}).toArray()
    expect(customers).toHaveLength(1)
    expect(customers[0]).toMatchObject({ name: 'Won Lead', tags: [] })
    expect(String(customers[0]?.leadId)).toBe(String(converted))

    const lead = await db.collection('leads').findOne({ _id: converted })
    expect(String(lead?.convertedCustomerId)).toBe(String(customers[0]?._id))
    const activity = await db.collection('activities').findOne({ leadId: converted })
    expect(String(activity?.customerId)).toBe(String(customers[0]?._id))
    expect((await db.collection('leads').findOne({ _id: fresh }))?.convertedCustomerId ?? null).toBeNull()

    expect(await migration.up(db)).toEqual({ customersLinked: 0, activitiesLinked: 0 })
    expect(await db.collection('customers').countDocuments()).toBe(1)
  })
})