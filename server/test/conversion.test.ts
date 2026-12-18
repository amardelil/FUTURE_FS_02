import { describe, expect, it } from 'vitest'
import { Customer } from '../src/models/Customer.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const leadBody = { name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme', phone: '+251911000000', notes: 'Met at expo' }
const newLead = async (token: string, over: object = {}) =>
  (await api().post('/api/leads').set(bearer(token)).send({ ...leadBody, ...over }).expect(201)).body.lead
const convert = (token: string, id: string) => api().post(`/api/leads/${id}/convert`).set(bearer(token))

describe('lead conversion', () => {
  it('creates a customer, keeps the lead, and links both ways', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token)

    const res = await convert(owner.token, lead.id).expect(201)
    expect(res.body.customer).toMatchObject({ name: 'Sara Bekele', company: 'Acme', email: 'sara@acme.com', notes: 'Met at expo', leadId: lead.id })
    expect(res.body.lead).toMatchObject({ status: 'converted', convertedCustomerId: res.body.customer.id })

    const kept = await api().get(`/api/leads/${lead.id}`).set(bearer(owner.token)).expect(200)
    expect(kept.body.lead.status).toBe('converted')
    expect(kept.body.lead.convertedAt).toBeTruthy()
  })

  it('is idempotent, even when two requests collide', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token)
    const [a, b] = await Promise.all([convert(owner.token, lead.id), convert(owner.token, lead.id)])
    expect([a.status, b.status].every((s) => s === 200 || s === 201)).toBe(true)
    await convert(owner.token, lead.id).expect(200)
    expect(await Customer.countDocuments({ leadId: lead.id })).toBe(1)
  })

  it('carries the lead history onto the customer timeline', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token)
    const { customer } = (await convert(owner.token, lead.id).expect(201)).body

    const timeline = await api().get(`/api/customers/${customer.id}/timeline`).set(bearer(owner.token)).expect(200)
    const types = timeline.body.data.map((a: { type: string }) => a.type)
    expect(types).toEqual(expect.arrayContaining(['lead_created', 'lead_converted']))

    // later edits of the converted lead keep landing on the customer
    await api().put(`/api/leads/${lead.id}`).set(bearer(owner.token)).send({ ...leadBody, status: 'converted', notes: 'Updated' }).expect(200)
    const after = await api().get(`/api/customers/${customer.id}/timeline`).set(bearer(owner.token)).expect(200)
    expect(after.body.data.length).toBe(timeline.body.data.length + 1)
  })

  it('keeps customer history when the converted lead is deleted', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token)
    const { customer } = (await convert(owner.token, lead.id).expect(201)).body
    await api().delete(`/api/leads/${lead.id}`).set(bearer(owner.token)).expect(204)

    const timeline = await api().get(`/api/customers/${customer.id}/timeline`).set(bearer(owner.token)).expect(200)
    expect(timeline.body.data.length).toBeGreaterThan(0)
    await api().get(`/api/customers/${customer.id}`).set(bearer(owner.token)).expect(200)
  })

  it('routes the old status controls through conversion', async () => {
    const owner = await registerAndLogin()
    const viaEdit = await newLead(owner.token, { email: 'a@acme.com' })
    const viaBulk = await newLead(owner.token, { email: 'b@acme.com' })

    const edited = await api().put(`/api/leads/${viaEdit.id}`).set(bearer(owner.token)).send({ ...leadBody, email: 'a@acme.com', status: 'converted' }).expect(200)
    expect(edited.body.lead.status).toBe('converted')
    const bulk = await api().patch('/api/leads/bulk/status').set(bearer(owner.token)).send({ ids: [viaBulk.id], status: 'converted' }).expect(200)
    expect(bulk.body).toEqual({ updated: 1, skipped: 0 })

    const customers = await api().get('/api/customers').set(bearer(owner.token)).expect(200)
    expect(customers.body.meta.total).toBe(2)
  })

  it('never lets a customer go back to being a lead', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token)
    await convert(owner.token, lead.id).expect(201)

    await api().put(`/api/leads/${lead.id}`).set(bearer(owner.token)).send({ ...leadBody, status: 'new' }).expect(409)
    const bulk = await api().patch('/api/leads/bulk/status').set(bearer(owner.token)).send({ ids: [lead.id], status: 'contacted' }).expect(200)
    expect(bulk.body).toEqual({ updated: 0, skipped: 1 })
    const still = await api().get(`/api/leads/${lead.id}`).set(bearer(owner.token)).expect(200)
    expect(still.body.lead.status).toBe('converted')
  })

  it('does not let a new lead be created as converted', async () => {
    const owner = await registerAndLogin()
    const lead = await newLead(owner.token, { status: 'converted' })
    expect(lead.status).toBe('new')
    expect((await api().get('/api/customers').set(bearer(owner.token))).body.meta.total).toBe(0)
  })

  it('lets a rep convert their own lead, and only that', async () => {
    const owner = await registerAndLogin()
    const rep = await addMember(owner.organization.id, 'rep')
    const mine = await newLead(rep.token, { email: 'mine@acme.com' })
    const theirs = await newLead(owner.token, { email: 'theirs@acme.com' })

    const res = await convert(rep.token, mine.id).expect(201)
    expect(res.body.customer.ownerId).toBe(rep.user.id)
    await convert(rep.token, theirs.id).expect(404)
  })

  it('does not convert another organization lead', async () => {
    const a = await registerAndLogin()
    const b = await registerAndLogin()
    const lead = await newLead(a.token)
    await convert(b.token, lead.id).expect(404)
    expect(await Customer.countDocuments()).toBe(0)
  })
})

describe('lead assignment', () => {
  it('lets managers assign, logs it, and changes what a rep can see', async () => {
    const owner = await registerAndLogin()
    const manager = await addMember(owner.organization.id, 'manager')
    const rep = await addMember(owner.organization.id, 'rep')
    const lead = await newLead(owner.token)
    const assign = (token: string, ownerId: string) =>
      api().patch(`/api/leads/${lead.id}/assign`).set(bearer(token)).send({ ownerId })

    await assign(rep.token, rep.user.id).expect(403)
    await api().get(`/api/leads/${lead.id}`).set(bearer(rep.token)).expect(404)

    const ok = await assign(manager.token, rep.user.id).expect(200)
    expect(ok.body.lead.ownerId).toBe(rep.user.id)
    await api().get(`/api/leads/${lead.id}`).set(bearer(rep.token)).expect(200)

    const log = await api().get(`/api/activities?leadId=${lead.id}`).set(bearer(owner.token)).expect(200)
    expect(log.body.data.some((a: { description: string }) => a.description.includes('was assigned to'))).toBe(true)
  })

  it('refuses people outside the team', async () => {
    const owner = await registerAndLogin()
    const stranger = await registerAndLogin()
    const lead = await newLead(owner.token)
    await api().patch(`/api/leads/${lead.id}/assign`).set(bearer(owner.token)).send({ ownerId: stranger.user.id }).expect(404)
    await api().patch(`/api/leads/${lead.id}/assign`).set(bearer(stranger.token)).send({ ownerId: stranger.user.id }).expect(404)
  })
})