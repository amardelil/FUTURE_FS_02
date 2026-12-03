import { env } from '../config/env.js'

const admins = new Set(
  env.ADMIN_EMAILS.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean),
)

/** The ADMIN_EMAILS variable is the single source of truth for who is an admin. */
export const roleFor = (email: string): 'admin' | 'user' =>
  admins.has(email.trim().toLowerCase()) ? 'admin' : 'user'