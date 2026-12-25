export const POSITION_STEP = 1000

/**
 * Where to place a card between two neighbours. Returns null when there is no room left
 * between them (or they are out of order), meaning the column must be renumbered first.
 */
export function positionBetween(lo: number | null, hi: number | null, end: number): number | null {
  if (lo !== null && hi !== null) {
    const mid = (lo + hi) / 2
    return mid > lo && mid < hi ? mid : null
  }
  if (lo !== null) return lo + POSITION_STEP
  if (hi !== null) return hi - POSITION_STEP
  return end + POSITION_STEP
}
