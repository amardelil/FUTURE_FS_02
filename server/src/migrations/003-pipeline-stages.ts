import { defaultStages } from '../pipelineDefaults.js'
import type { Migration } from './types.js'

export const migration: Migration = {
  id: '003-default-pipeline-stages',
  async up(db) {
    const result = await db
      .collection('organizations')
      .updateMany(
        { $or: [{ pipelineStages: { $exists: false } }, { pipelineStages: { $size: 0 } }] },
        { $set: { pipelineStages: defaultStages() } },
      )
    return { organizationsUpdated: result.modifiedCount }
  },
}
