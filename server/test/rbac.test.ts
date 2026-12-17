import { describe, expect, it } from 'vitest'
import { User } from '../src/models/User.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const leadBody = { name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme' }

async function team() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const orgId = owner.organization.id
  const admin = await addMember(orgId, 'admin')
  const manager = await addMember(orgId, 'manager')
  const rep = await addMember(orgId, 'rep')
  const lead = (await api().post('/api/leads').set(bearer(owner.token)).send(leadBody).expect(201)).body.lead
  return { owner, admin, manager, rep, lead }
}

describe('rbac', () => {
  it('rejects unauthenticated requests', async () => {
    await api().get('/api/leads').expect(401)
  })

  it('lets every role read leads and analytics', async () => {
    const t = await team()
    for (const who of [t.owner, t.admin, t.manager, t.rep]) {
      await api().get('/api/leads').set(bearer(who.token)).expect(200)
      await api().get('/api/analytics/summary').set(bearer(who.token)).expect(200)
    }
  })

  it('limits deleting and bulk changes to managers and above', async () => {
    const t = await team()
    const denied = await api().delete(`/api/leads/${t.lead.id}`).set(bearer(t.rep.token)).expect(403)
    expect(denied.body.message).toContain('permission')
    await api().patch('/api/leads/bulk/status').set(bearer(t.rep.token)).send({ ids: [t.lead.id], status: 'contacted' }).expect(403)
    await api().delete('/api/leads/bulk').set(bearer(t.rep.token)).send({ ids: [t.lead.id] }).expect(403)
    await api().get(`/api/leads/${t.lead.id}`).set(bearer(t.owner.token)).expect(200)

    const bulk = await api().patch('/api/leads/bulk/status').set(bearer(t.manager.token)).send({ ids: [t.lead.id], status: 'contacted' }).expect(200)
    expect(bulk.body.updated).toBe(1)
    await api().delete(`/api/leads/${t.lead.id}`).set(bearer(t.admin.token)).expect(204)
  })

  it('shows a rep only their own leads', async () => {
    const t = await team()
    const own = (await api().post('/api/leads').set(bearer(t.rep.token)).send({ ...leadBody, name: 'Rep Lead', email: 'rep@acme.com' }).expect(201)).body.lead

    const repList = await api().get('/api/leads').set(bearer(t.rep.token)).expect(200)
    expect(repList.body.meta.total).toBe(1)
    expect(repList.body.data[0].id).toBe(own.id)

    await api().get(`/api/leads/${t.lead.id}`).set(bearer(t.rep.token)).expect(404)
    await api().put(`/api/leads/${t.lead.id}`).set(bearer(t.rep.token)).send({ ...leadBody, name: 'Hijacked' }).expect(404)
    await api().get(`/api/leads/${own.id}`).set(bearer(t.rep.token)).expect(200)

    const managerList = await api().get('/api/leads').set(bearer(t.manager.token)).expect(200)
    expect(managerList.body.meta.total).toBe(2)
  })

  it('hides other people follow-ups from a rep', async () => {
    const t = await team()
    const followUp = (
      await api()
        .post('/api/follow-ups')
        .set(bearer(t.owner.token))
        .send({ leadId: t.lead.id, scheduledAt: new Date(Date.now() + 86_400_000).toISOString() })
        .expect(201)
    ).body.followUp

    const repList = await api().get('/api/follow-ups').set(bearer(t.rep.token)).expect(200)
    expect(repList.body.data).toEqual([])
    await api().patch(`/api/follow-ups/${followUp.id}`).set(bearer(t.rep.token)).send({ completed: true }).expect(404)
    await api().delete(`/api/follow-ups/${followUp.id}`).set(bearer(t.rep.token)).expect(404)

    const managerList = await api().get('/api/follow-ups').set(bearer(t.manager.token)).expect(200)
    expect(managerList.body.data).toHaveLength(1)
  })

  it('limits rep analytics to their own records', async () => {
    const t = await team()
    await api().post('/api/leads').set(bearer(t.rep.token)).send({ ...leadBody, name: 'Rep Lead', email: 'rep@acme.com' }).expect(201)

    const rep = await api().get('/api/analytics/summary').set(bearer(t.rep.token)).expect(200)
    const manager = await api().get('/api/analytics/summary').set(bearer(t.manager.token)).expect(200)
    expect(rep.body.totals.total).toBe(1)
    expect(manager.body.totals.total).toBe(2)
  })

  it('applies a role change on the very next request', async () => {
    const t = await team()
    await api().patch('/api/leads/bulk/status').set(bearer(t.manager.token)).send({ ids: [t.lead.id], status: 'contacted' }).expect(200)

    await User.updateOne({ _id: t.manager.user._id }, { orgRole: 'rep' })

    await api().patch('/api/leads/bulk/status').set(bearer(t.manager.token)).send({ ids: [t.lead.id], status: 'converted' }).expect(403)
  })
})