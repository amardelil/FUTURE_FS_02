import request from 'supertest'
import { app } from '../src/app.js'
import { User } from '../src/models/User.js'
import type { OrgRole } from '../src/permissions.js'
import { signToken } from '../src/utils/token.js'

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
  return {
    token: res.body.token as string,
    user: res.body.user,
    organization: res.body.organization as { id: string; name: string; plan: string },
    credentials,
  }
}

export async function addMember(organizationId: string, orgRole: OrgRole) {
  counter += 1
  const user = await User.create({
    name: `${orgRole} ${counter}`,
    email: `${orgRole}${counter}-${Date.now()}@example.com`,
    passwordHash: 'not-used-in-tests',
    organizationId,
    orgRole,
  })
  return { token: signToken(user.id), user }
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` })