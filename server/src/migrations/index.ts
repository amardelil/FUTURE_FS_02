import { migration as organizations } from './001-organizations.js'
import type { Migration } from './types.js'

export const migrations: Migration[] = [organizations]