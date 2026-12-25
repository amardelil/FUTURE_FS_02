import mongoose from 'mongoose'
import { describe, expect, it } from 'vitest'
import { migration } from '../src/migrations/003-pipeline-stages.js'

describe('migration 003-default-pipeline-stages', () => {
  it('gives organizations without stages the defaults and leaves custom ones alone', async () => {
    const db = mongoose.connection.db
    if (!db) throw new Error('No database connection')
    const now = new Date()
    const custom = [{ key: 'stg_x', name: 'Mine', probability: 10 }]
    await db.collection('organizations').insertMany([
      { name: 'Old', plan: 'free', createdAt: now, updatedAt: now },
      { name: 'Empty', plan: 'free', pipelineStages: [], createdAt: now, updatedAt: now },
      { name: 'Custom', plan: 'free', pipelineStages: custom, createdAt: now, updatedAt: now },
    ])

    expect(await migration.up(db)).toEqual({ organizationsUpdated: 2 })
    expect((await db.collection('organizations').findOne({ name: 'Old' }))?.pipelineStages).toHaveLength(3)
    expect((await db.collection('organizations').findOne({ name: 'Custom' }))?.pipelineStages).toEqual(custom)
    expect(await migration.up(db)).toEqual({ organizationsUpdated: 0 })
  })
})
