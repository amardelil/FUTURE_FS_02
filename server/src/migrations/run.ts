import 'dotenv/config'
import mongoose from 'mongoose'
import { migrations } from './index.js'

interface MigrationLog {
  _id: string
  lastRunAt: Date
  result: unknown
}

async function main() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')

  await mongoose.connect(uri)
  const db = mongoose.connection.db
  if (!db) throw new Error('No database connection')

  for (const m of migrations) {
    const result = await m.up(db)
    await db
      .collection<MigrationLog>('migrations')
      .updateOne({ _id: m.id }, { $set: { lastRunAt: new Date(), result } }, { upsert: true })
    console.log(`${m.id}:`, result)
  }
  await mongoose.disconnect()
}

main().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})