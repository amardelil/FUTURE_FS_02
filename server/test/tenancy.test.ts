import { describe, expect, it } from 'vitest'
import { api, bearer, registerAndLogin } from './helpers.js'

const leadBody = { name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme' }

async function twoTenants() {
  const a = await registerAndLogin({ name: 'Owner A' })
  const b = await registerAndLogin({ name: 'Owner B' })
  const lead = (await api().post('/api/leads').set(bearer(a.token)).send(leadBody).expect(201)).body.lead
  const followUp = (
    await api()
      .post('/api/follow-ups')
      .set(bearer(a.token))
      .send({ leadId: lead.id, scheduledAt: new Date(Date.now() + 86_400_000).toISOString(), notes: 'Call', priority: 'high' })
      .expect(201)
  ).body.followUp
  return { a, b, lead, followUp }
}

describe('organizations', () => {
  it('creates an organization and an owner at registration', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Abebe Kebede', email: 'abebe@example.com', password: 'password123' })
      .expect(201)
    expect(res.body.organization).toMatchObject({ name: "Abebe Kebede's business", plan: 'free' })
    expect(res.body.user.orgRole).toBe('owner')
    expect(res.body.user.organizationId).toBeUndefined()

    const me = await api().get('/api/auth/me').set(bearer(res.body.token)).expect(200)
    expect(me.body.organization.id).toBe(res.body.organization.id)
  })

  it('uses the business name when one is given', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Abebe Kebede', email: 'abebe2@example.com', password: 'password123', organizationName: 'Addis Traders' })
      .expect(201)
    expect(res.body.organization.name).toBe('Addis Traders')
  })
})

describe('tenant isolation', () => {
  it('lists only the caller organization leads', async () => {
    const { a, b } = await twoTenants()
    const mine = await api().get('/api/leads').set(bearer(a.token)).expect(200)
    const theirs = await api().get('/api/leads').set(bearer(b.token)).expect(200)
    expect(mine.body.meta.total).toBe(1)
    expect(theirs.body.meta.total).toBe(0)
    expect(theirs.body.data).toEqual([])
  })

  it('cannot read, edit, or delete another organization lead', async () => {
    const { a, b, lead } = await twoTenants()
    await api().get(`/api/leads/${lead.id}`).set(bearer(b.token)).expect(404)
    await api().put(`/api/leads/${lead.id}`).set(bearer(b.token)).send({ ...leadBody, name: 'Hijacked' }).expect(404)
    await api().delete(`/api/leads/${lead.id}`).set(bearer(b.token)).expect(404)

    const still = await api().get(`/api/leads/${lead.id}`).set(bearer(a.token)).expect(200)
    expect(still.body.lead.name).toBe('Sara Bekele')
  })

  it('ignores foreign ids in bulk operations', async () => {
    const { a, b, lead } = await twoTenants()
    const status = await api().patch('/api/leads/bulk/status').set(bearer(b.token)).send({ ids: [lead.id], status: 'contacted' }).expect(200)
    expect(status.body.updated).toBe(0)
    const removed = await api().delete('/api/leads/bulk').set(bearer(b.token)).send({ ids: [lead.id] }).expect(200)
    expect(removed.body.deleted).toBe(0)

    const still = await api().get(`/api/leads/${lead.id}`).set(bearer(a.token)).expect(200)
    expect(still.body.lead.status).toBe('new')
  })

  it('isolates follow-ups and activities', async () => {
    const { a, b, lead, followUp } = await twoTenants()
    const theirs = await api().get('/api/follow-ups').set(bearer(b.token)).expect(200)
    expect(theirs.body.data).toEqual([])
    await api().post('/api/follow-ups').set(bearer(b.token)).send({ leadId: lead.id, scheduledAt: new Date().toISOString() }).expect(404)
    await api().patch(`/api/follow-ups/${followUp.id}`).set(bearer(b.token)).send({ completed: true }).expect(404)
    await api().delete(`/api/follow-ups/${followUp.id}`).set(bearer(b.token)).expect(404)

    const activitiesB = await api().get('/api/activities').set(bearer(b.token)).expect(200)
    expect(activitiesB.body.data).toEqual([])
    const activitiesA = await api().get('/api/activities').set(bearer(a.token)).expect(200)
    expect(activitiesA.body.data.length).toBeGreaterThan(0)
  })

  it('counts only own data in analytics', async () => {
    const { a, b } = await twoTenants()
    const mine = await api().get('/api/analytics/summary').set(bearer(a.token)).expect(200)
    const theirs = await api().get('/api/analytics/summary').set(bearer(b.token)).expect(200)
    expect(mine.body.totals.total).toBe(1)
    expect(theirs.body.totals.total).toBe(0)
  })
})