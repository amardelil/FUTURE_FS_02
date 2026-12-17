import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Platform-operator tools that are cross-tenant by design.
const ALLOWED = ['admin.controller.ts']

describe('architecture', () => {
  it('controllers never import Mongoose models directly', () => {
    const dir = join(process.cwd(), 'src', 'controllers')
    const offenders = readdirSync(dir)
      .filter((f) => f.endsWith('.ts') && !ALLOWED.includes(f))
      .filter((f) => /from ['"]\.\.\/models\//.test(readFileSync(join(dir, f), 'utf8')))
    expect(offenders).toEqual([])
  })
})