import { describe, expect, it } from 'vitest'
import { ASSIGNABLE_ROLES, canAssign, ORG_ROLES } from '../../src/permissions.js'

describe('canAssign', () => {
  it('lets the owner assign everything below it', () => {
    for (const r of ['admin', 'manager', 'rep'] as const) expect(canAssign('owner', r)).toBe(true)
  })

  it('lets an admin assign only manager and rep', () => {
    expect(canAssign('admin', 'manager')).toBe(true)
    expect(canAssign('admin', 'rep')).toBe(true)
    expect(canAssign('admin', 'admin')).toBe(false)
  })

  it('lets sales roles assign nothing', () => {
    for (const r of ORG_ROLES) {
      expect(canAssign('manager', r)).toBe(false)
      expect(canAssign('rep', r)).toBe(false)
    }
  })

  it('never lets anyone assign or manage the owner', () => {
    for (const actor of ORG_ROLES) expect(canAssign(actor, 'owner')).toBe(false)
    expect(canAssign(undefined, 'rep')).toBe(false)
  })

  it('only ever assigns roles strictly below the actor', () => {
    const rank = { rep: 0, manager: 1, admin: 2, owner: 3 } as const
    for (const actor of ORG_ROLES) {
      for (const target of ASSIGNABLE_ROLES[actor]) expect(rank[target]).toBeLessThan(rank[actor])
    }
  })
})