import { describe, expect, it } from 'vitest'
import { positionBetween } from '../../src/services/ordering.js'

describe('positionBetween', () => {
  it('uses the midpoint between two neighbours', () => {
    expect(positionBetween(1000, 2000, 5000)).toBe(1500)
  })

  it('goes after the last or before the first', () => {
    expect(positionBetween(3000, null, 3000)).toBe(4000)
    expect(positionBetween(null, 1000, 3000)).toBe(0)
  })

  it('starts an empty column after the end marker', () => {
    expect(positionBetween(null, null, 0)).toBe(1000)
    expect(positionBetween(null, null, 4000)).toBe(5000)
  })

  it('asks for a renumber when there is no room or the order is reversed', () => {
    expect(positionBetween(1, 1 + Number.EPSILON, 10)).toBeNull()
    expect(positionBetween(2000, 1000, 10)).toBeNull()
    expect(positionBetween(1000, 1000, 10)).toBeNull()
  })
})
