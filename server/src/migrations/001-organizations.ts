import type { Migration } from './types.js'

const OWNED_COLLECTIONS = ['leads', 'followups', 'activities']

export const migration: Migration = {
  id: '001-organizations',
  async up(db) {
    const users = db.collection('users')
    const organizations = db.collection('organizations')
    let usersAssigned = 0
    let recordsStamped = 0

    for await (const user of users.find({}).project({ name: 1, organizationId: 1 })) {
      let organizationId = user.organizationId

      if (!organizationId) {
        const now = new Date()
        // Keyed by createdBy: a crashed run can be repeated without creating duplicates.
        const org = await organizations.findOneAndUpdate(
          { createdBy: user._id },
          {
            $setOnInsert: {
              name: `${user.name}'s business`.slice(0, 120),
              plan: 'free',
              createdBy: user._id,
              createdAt: now,
              updatedAt: now,
            },
          },
          { upsert: true, returnDocument: 'after' },
        )
        if (!org) throw new Error(`Could not create an organization for user ${user._id}`)
        organizationId = org._id
        await users.updateOne({ _id: user._id }, { $set: { organizationId, orgRole: 'owner' } })
        usersAssigned += 1
      }

      for (const name of OWNED_COLLECTIONS) {
        const result = await db
          .collection(name)
          .updateMany({ owner: user._id, organizationId: { $exists: false } }, { $set: { organizationId } })
        recordsStamped += result.modifiedCount
      }
    }
    return { usersAssigned, recordsStamped }
  },
}