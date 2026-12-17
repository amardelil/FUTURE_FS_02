import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { afterAll, afterEach, beforeAll } from 'vitest'

process.env.MONGOMS_STARTUP_TIMEOUT = '60000'

let mongo: MongoMemoryServer | undefined

beforeAll(async () => {
  const opts = { instance: { startupTimeout: 60_000 } } as unknown as Parameters<typeof MongoMemoryServer.create>[0]
  mongo = await MongoMemoryServer.create(opts)
  await mongoose.connect(mongo.getUri())
  await mongoose.syncIndexes()
})

afterEach(async () => {
  const { collections } = mongoose.connection
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})))
})

afterAll(async () => {
  await mongoose.disconnect()
  if (mongo) await mongo.stop()
})