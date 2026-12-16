import { describe, expect, it } from 'vitest'
import { api, bearer, registerAndLogin } from './helpers.js'

describe('auth', () => {
  it('registers a user and never returns the password hash', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Abebe Kebede', email: 'Abebe@Example.com', password: 'password123' })
    expect(res.status).toBe(201)
    expect(res.body.token).toEqual(expect.any(String))
    expect(res.body.user).toMatchObject({ name: 'Abebe Kebede', email: 'abebe@example.com' })
    expect(res.body.user.passwordHash).toBeUndefined()
  })

  it('rejects a duplicate email', async () => {
    const { credentials } = await registerAndLogin()
    const res = await api().post('/api/auth/register').send(credentials)
    expect(res.status).toBe(409)
  })

  it('rejects a weak password with field details', async () => {
    const res = await api().post('/api/auth/register').send({ name: 'Sara', email: 'sara@example.com', password: 'short' })
    expect(res.status).toBe(400)
    expect(res.body.details.password).toBeDefined()
  })

  it('signs in with the right password and rejects the wrong one', async () => {
    const { credentials } = await registerAndLogin()
    const ok = await api().post('/api/auth/login').send({ email: credentials.email, password: credentials.password })
    expect(ok.status).toBe(200)
    expect(ok.body.token).toEqual(expect.any(String))

    const bad = await api().post('/api/auth/login').send({ email: credentials.email, password: 'wrong-password' })
    expect(bad.status).toBe(401)
  })

  it('protects /auth/me', async () => {
    const anonymous = await api().get('/api/auth/me')
    expect(anonymous.status).toBe(401)

    const { token, credentials } = await registerAndLogin()
    const res = await api().get('/api/auth/me').set(bearer(token))
    expect(res.status).toBe(200)
    expect(res.body.user.email).toBe(credentials.email)
  })
})