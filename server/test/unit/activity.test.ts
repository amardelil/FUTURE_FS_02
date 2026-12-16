import { describe, expect, it } from 'vitest'
import { statusChangeEvent } from '../../src/services/activity.js'

const lead = { name: 'Sara', company: 'Acme' }

describe('statusChangeEvent', () => {
  it('reports a conversion', () => {
    expect(statusChangeEvent(lead, 'contacted', 'converted').type).toBe('lead_converted')
  })

  it('reports first contact', () => {
    expect(statusChangeEvent(lead, 'new', 'contacted').type).toBe('lead_contacted')
  })

  it('falls back to a plain update when the status is unchanged', () => {
    expect(statusChangeEvent(lead, 'new', 'new').type).toBe('lead_updated')
  })
})