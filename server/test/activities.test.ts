import { describe, expect, it } from 'vitest'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

async function setup() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  const rep2 = await addMember(owner.organization.id, 'rep')
  const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz Tesfaye' }).expect(201)).body.customer
  await api().patch(`/api/customers/${customer.id}/assign`).set(bearer(manager.token)).send({ ownerId: rep.user.id }).expect(200)
  return { owner, manager, rep, rep2, customer }
}

const log = (token: string, body: object) => api().post('/api/activities').set(bearer(token)).send(body)
const customerTimeline = async (token: string, id: string) =>
  (await api().get(`/api/customers/${id}/timeline`).set(bearer(token)).expect(200)).body.data as { id: string; type: string; ownerId: string; meta?: Record<string, string> }[]
const dealTimeline = async (token: string, id: string) =>
  (await api().get(`/api/deals/${id}/timeline`).set(bearer(token)).expect(200)).body.data as { id: string; type: string; meta?: Record<string, string> }[]

describe('logging activities', () => {
  it('logs calls, meetings, emails, and notes on a customer, newest first', async () => {
    const { rep, customer } = await setup()
    for (const type of ['call', 'meeting', 'email', 'note']) {
      await log(rep.token, { type, description: `A ${type}`, customerId: customer.id }).expect(201)
    }
    const entries = await customerTimeline(rep.token, customer.id)
    expect(entries.map((e) => e.type)).toEqual(['note', 'email', 'meeting', 'call'])
    expect(entries[0]?.ownerId).toBe(rep.user.id)
  })

  it('validates input', async () => {
    const { rep, customer } = await setup()
    await log(rep.token, { type: 'call', description: '   ', customerId: customer.id }).expect(400)
    await log(rep.token, { type: 'call', description: 'x' }).expect(400)
    await log(rep.token, { type: 'party', description: 'x', customerId: customer.id }).expect(400)
    await log(rep.token, { type: 'note', description: 'x'.repeat(1001), customerId: customer.id }).expect(400)
    await log(rep.token, { type: 'lead_created', description: 'x', customerId: customer.id }).expect(400)
  })

  it('shows deal activity on both the deal and the customer timeline', async () => {
    const { rep, customer } = await setup()
    const deal = (await api().post('/api/deals').set(bearer(rep.token)).send({ customerId: customer.id, title: 'Order', value: 100 }).expect(201)).body.deal
    await log(rep.token, { type: 'note', description: 'Sent the quote', dealId: deal.id }).expect(201)
    expect((await dealTimeline(rep.token, deal.id)).map((e) => e.type)).toEqual(['note', 'deal_created'])
    expect((await customerTimeline(rep.token, customer.id)).map((e) => e.type)).toEqual(['note', 'deal_created'])
  })

  it('respects the rep scope and organization boundaries', async () => {
    const { rep2, customer } = await setup()
    await log(rep2.token, { type: 'note', description: 'x', customerId: customer.id }).expect(404)
    const other = await registerAndLogin({ name: 'Other' })
    await log(other.token, { type: 'note', description: 'x', customerId: customer.id }).expect(404)
    await api().get(`/api/customers/${customer.id}/timeline`).set(bearer(other.token)).expect(404)
  })
})

describe('deleting activities', () => {
  it('lets the author or a manager delete, and nobody else', async () => {
    const { manager, rep, rep2, customer } = await setup()
    const entry = async () => (await log(rep.token, { type: 'note', description: 'Private note', customerId: customer.id }).expect(201)).body.activity.id
    await api().delete(`/api/activities/${await entry()}`).set(bearer(rep.token)).expect(204)
    await api().delete(`/api/activities/${await entry()}`).set(bearer(manager.token)).expect(204)
    const kept = await entry()
    await api().delete(`/api/activities/${kept}`).set(bearer(rep2.token)).expect(403)
    expect((await customerTimeline(rep.token, customer.id)).some((e) => e.id === kept)).toBe(true)
  })

  it('never deletes system events', async () => {
    const { owner, rep, customer } = await setup()
    await api().post('/api/deals').set(bearer(rep.token)).send({ customerId: customer.id, title: 'Order', value: 1 }).expect(201)
    const created = (await customerTimeline(rep.token, customer.id)).find((e) => e.type === 'deal_created')
    await api().delete(`/api/activities/${created?.id}`).set(bearer(owner.token)).expect(400)
  })

  it('keeps entries from other organizations safe', async () => {
    const { rep, customer } = await setup()
    const id = (await log(rep.token, { type: 'note', description: 'x', customerId: customer.id }).expect(201)).body.activity.id
    const other = await registerAndLogin({ name: 'Other' })
    await api().delete(`/api/activities/${id}`).set(bearer(other.token)).expect(404)
  })
})

describe('deal events', () => {
  it('records creation, moves, closing, and reopening with structured details', async () => {
    const { rep, customer } = await setup()
    const auth = bearer(rep.token)
    const deal = (await api().post('/api/deals').set(auth).send({ customerId: customer.id, title: 'Order', value: 2500.5 }).expect(201)).body.deal
    await api().patch(`/api/deals/${deal.id}/move`).set(auth).send({ stageKey: 'stg_proposal' }).expect(200)
    await api().post(`/api/deals/${deal.id}/close`).set(auth).send({ outcome: 'lost', reason: 'Price too high' }).expect(200)
    await api().post(`/api/deals/${deal.id}/reopen`).set(auth).expect(200)
    const entries = await dealTimeline(rep.token, deal.id)
    expect(entries.map((e) => e.type)).toEqual(['deal_reopened', 'deal_lost', 'deal_stage_changed', 'deal_created'])
    expect(entries[2]?.meta).toMatchObject({ title: 'Order', from: 'Discovery', to: 'Proposal' })
    expect(entries[1]?.meta).toMatchObject({ reason: 'Price too high', currency: 'ETB', value: 2500.5 })
    expect(entries[3]?.meta).toMatchObject({ title: 'Order', value: 2500.5 })
  })

  it('does not record a move that stays in the same column', async () => {
    const { rep, customer } = await setup()
    const auth = bearer(rep.token)
    const first = (await api().post('/api/deals').set(auth).send({ customerId: customer.id, title: 'One', value: 1 }).expect(201)).body.deal
    await api().post('/api/deals').set(auth).send({ customerId: customer.id, title: 'Two', value: 1 }).expect(201)
    await api().patch(`/api/deals/${first.id}/move`).set(auth).send({ stageKey: 'stg_discovery' }).expect(200)
    expect((await dealTimeline(rep.token, first.id)).map((e) => e.type)).toEqual(['deal_created'])
  })
})

describe('the original activity list', () => {
  it('still returns only the original lead events', async () => {
    const { owner, rep, customer } = await setup()
    await log(rep.token, { type: 'note', description: 'x', customerId: customer.id }).expect(201)
    await api().post('/api/leads').set(bearer(owner.token)).send({ name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme' }).expect(201)
    const list = await api().get('/api/activities').set(bearer(owner.token)).expect(200)
    const types = list.body.data.map((a: { type: string }) => a.type)
    expect(types).toContain('lead_created')
    expect(types).not.toContain('note')
    expect(types).not.toContain('deal_created')
  })
})
