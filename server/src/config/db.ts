import mongoose from 'mongoose'
import { env } from './env.js'

let connecting: Promise<typeof mongoose> | null = null

export async function connectDb(): Promise<void> {
  if (mongoose.connection.readyState === 1) return
  mongoose.set('strictQuery', true)
  // family: 4 fixes the Windows DNS bug we found earlier
  connecting ??= mongoose
    .connect(env.MONGODB_URI, { family: 4, serverSelectionTimeoutMS: 8000 })
    .catch((err) => {
      connecting = null
      throw err
    })
  await connecting
}
