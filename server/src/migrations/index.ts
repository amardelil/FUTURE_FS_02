import { migration as organizations } from './001-organizations.js'
import { migration as customers } from './002-customers.js'
import type { Migration } from './types.js'

export const migrations: Migration[] = [organizations, customers]