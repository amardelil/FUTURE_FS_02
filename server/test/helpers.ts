import request from 'supertest'
import { app } from '../src/app.js'

export const api = () => request(app)

let counter = 0

export async function registerAndLogin(overrides: Partial<{ name: string; email: string; password: string }> = {}) {
  counter += 1
  const credentials = {
    name: 'Test User',
    email: `user${counter}-${Date.now()}@example.com`,
    password: 'password123',
    ...overrides,
  }
  const res = await api().post('/api/auth/register').send(credentials).expect(201)
  return { token: res.body.token as string, user: res.body.user, credentials }
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })