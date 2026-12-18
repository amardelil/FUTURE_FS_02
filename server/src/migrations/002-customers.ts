import type { Migration } from './types.js'

export const migration: Migration = {
  id: '002-customers-from-converted-leads',
  async up(db) {
    const leads = db.collection('leads')
    const customers = db.collection('customers')
    const activities = db.collection('activities')
    let customersLinked = 0
    let activitiesLinked = 0

    const cursor = leads.find({ status: 'converted', organizationId: { $exists: true }, convertedCustomerId: null })
    for await (const lead of cursor) {
      const now = new Date()
      // organizationId and leadId come from the filter, which also makes a rerun find the same customer.
      const customer = await customers.findOneAndUpdate(
        { organizationId: lead.organizationId, leadId: lead._id },
        {
          $setOnInsert: {
            owner: lead.owner,
            name: lead.name,
            company: lead.company ?? '',
            email: lead.email ?? '',
            phone: lead.phone ?? '',
            source: lead.source ?? 'Website',
            notes: lead.notes ?? '',
            tags: [],
            contacts: [],
            deletedAt: null,
            createdAt: lead.updatedAt ?? now,
            updatedAt: now,
          },
        },
        { upsert: true, returnDocument: 'after' },
      )
      if (!customer) throw new Error(`Could not create a customer for lead ${lead._id}`)

      await leads.updateOne(
        { _id: lead._id },
        { $set: { convertedCustomerId: customer._id, convertedAt: lead.convertedAt ?? lead.updatedAt ?? now } },
      )
      const linked = await activities.updateMany(
        { leadId: lead._id, customerId: { $exists: false } },
        { $set: { customerId: customer._id } },
      )
      customersLinked += 1
      activitiesLinked += linked.modifiedCount
    }
    return { customersLinked, activitiesLinked }
  },
}