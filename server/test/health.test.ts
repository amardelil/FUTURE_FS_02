import { describe, expect, it } from 'vitest'
import { api } from './helpers.js'

describe('platform', () => {
  it('answers the health check', async () => {
    const res = await api().get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('returns a JSON error for unknown routes', async () => {
    const res = await api().get('/api/does-not-exist')
    expect(res.status).toBe(404)
    expect(res.body.message).toContain('Route not found')
  })
})