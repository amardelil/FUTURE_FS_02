import { connectDb } from '../server/dist/config/db.js'
import { app } from '../server/dist/app.js'

export default async function handler(req, res) {
  try {
    await connectDb()
  } catch (err) {
    console.error('Database connection failed:', err)
    res.status(500).json({ message: 'We couldn’t reach the database. Please try again.' })
    return
  }
  return app(req, res)
}
