import type { mongo } from 'mongoose'

export interface MigrationResult {
  usersAssigned: number
  recordsStamped: number
}

export interface Migration {
  id: string
  /** Must be idempotent: running it twice changes nothing the second time. */
  up: (db: mongo.Db) => Promise<MigrationResult>
}