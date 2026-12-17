import { describe, expect, it } from 'vitest'
import { can, ORG_ROLES, PERMISSIONS, recordScope, ROLE_PERMISSIONS } from '../../src/permissions.js'

const ladder = ['rep', 'manager', 'admin', 'owner'] as const

describe('permission map', () => {
  it('grants every permission to the owner', () => {
    for (const p of PERMISSIONS) expect(can('owner', p)).toBe(true)
  })

  it('is hierarchical: each role includes everything the role below it has', () => {
    for (let i = 1; i < ladder.length; i++) {
      expect(ROLE_PERMISSIONS[ladder[i]]).toEqual(expect.arrayContaining([...ROLE_PERMISSIONS[ladder[i - 1]]]))
    }
  })

  it('has no duplicate permissions in any role', () => {
    for (const role of ORG_ROLES) {
      expect(new Set(ROLE_PERMISSIONS[role]).size).toBe(ROLE_PERMISSIONS[role].length)
    }
  })

  it('keeps billing to the owner and team management away from sales roles', () => {
    expect(can('admin', 'billing:manage')).toBe(false)
    expect(can('admin', 'team:manage')).toBe(true)
    expect(can('manager', 'team:manage')).toBe(false)
    expect(can('rep', 'team:manage')).toBe(false)
    expect(can('rep', 'lead:delete')).toBe(false)
    expect(can('rep', 'lead:bulk')).toBe(false)
  })

  it('denies everything when there is no role', () => {
    for (const p of PERMISSIONS) expect(can(undefined, p)).toBe(false)
  })

  it('limits reps to their own records', () => {
    expect(recordScope('rep')).toBe('own')
    expect(recordScope('manager')).toBe('all')
    expect(recordScope('admin')).toBe('all')
    expect(recordScope('owner')).toBe('all')
  })
})