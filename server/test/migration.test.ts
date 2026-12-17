import mongoose from 'mongoose'
import { describe, expect, it } from 'vitest'
import { migration } from '../src/migrations/001-organizations.js'

function database() {
  const db = mongoose.connection.db
  if (!db) throw new Error('No database connection')
  return db
}

describe('migration 001-organizations', () => {
  it('gives each legacy user an organization and stamps their records, and is safe to rerun', async () => {
    const db = database()
    const now = new Date()
    const userId = new mongoose.Types.ObjectId()
    await db.collection('users').insertOne({ _id: userId, name: 'Old User', email: 'old@example.com', passwordHash: 'x', role: 'user', createdAt: now, updatedAt: now })
    await db.collection('leads').insertOne({ owner: userId, name: 'Sara', email: 'sara@example.com', company: 'Acme', createdAt: now, updatedAt: now })
    await db.collection('followups').insertOne({ owner: userId, leadId: new mongoose.Types.ObjectId(), scheduledAt: now, createdAt: now, updatedAt: now })

    const first = await migration.up(db)
    expect(first).toEqual({ usersAssigned: 1, recordsStamped: 2 })

    const orgs = await db.collection('organizations').find({}).toArray()
    expect(orgs).toHaveLength(1)
    expect(orgs[0]).toMatchObject({ name: "Old User's business", plan: 'free' })

    const user = await db.collection('users').findOne({ _id: userId })
    expect(user?.orgRole).toBe('owner')
    expect(String(user?.organizationId)).toBe(String(orgs[0]?._id))

    const lead = await db.collection('leads').findOne({ owner: userId })
    expect(String(lead?.organizationId)).toBe(String(orgs[0]?._id))

    const second = await migration.up(db)
    expect(second).toEqual({ usersAssigned: 0, recordsStamped: 0 })
    expect(await db.collection('organizations').countDocuments()).toBe(1)
  })

  it('stamps records created after the first run (the deploy gap)', async () => {
    const db = database()
    const now = new Date()
    const userId = new mongoose.Types.ObjectId()
    await db.collection('users').insertOne({ _id: userId, name: 'Gap User', email: 'gap@example.com', passwordHash: 'x', createdAt: now, updatedAt: now })
    await migration.up(db)

    await db.collection('leads').insertOne({ owner: userId, name: 'Late', email: 'late@example.com', company: 'Co', createdAt: now, updatedAt: now })
    const rerun = await migration.up(db)
    expect(rerun).toEqual({ usersAssigned: 0, recordsStamped: 1 })
  })
})