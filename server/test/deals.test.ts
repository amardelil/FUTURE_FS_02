import { describe, expect, it } from 'vitest'
import { Deal } from '../src/models/Deal.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const D = 'stg_discovery'
const P = 'stg_proposal'

async function setup() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz Tesfaye' }).expect(201)).body.customer
  return { owner, manager, rep, customer }
}

const body = (customerId: string, over: object = {}) => ({ customerId, title: 'Bulk order', value: 2500.5, ...over })
const create = (token: string, customerId: string, over: object = {}) =>
  api().post('/api/deals').set(bearer(token)).send(body(customerId, over))
const make = async (token: string, customerId: string, over: object = {}) => (await create(token, customerId, over).expect(201)).body.deal
const board = async (token: string, query = '') => (await api().get(`/api/deals/board${query}`).set(bearer(token)).expect(200)).body.stages
const ids = (stage: { deals: { id: string }[] }) => stage.deals.map((d) => d.id)
const move = (token: string, id: string, payload: object) => api().patch(`/api/deals/${id}/move`).set(bearer(token)).send(payload)

describe('deals', () => {
  it('creates a deal in the first stage with the stage probability, and exposes money as a decimal', async () => {
    const { owner, customer } = await setup()
    const deal = await make(owner.token, customer.id)
    expect(deal).toMatchObject({
      title: 'Bulk order', value: 2500.5, currency: 'ETB', stageKey: D, status: 'open',
      probability: 20, customerName: 'Almaz Tesfaye', ownerId: owner.user.id,
    })
    expect(deal.valueMinor).toBeUndefined()
    const stored = await Deal.findById(deal.id)
    expect(stored?.valueMinor).toBe(250050)
  })

  it('validates input', async () => {
    const { owner, customer } = await setup()
    const bad = await create(owner.token, customer.id, { title: 'A', value: -5 }).expect(400)
    expect(bad.body.details.title).toBeDefined()
    expect(bad.body.details.value).toBeDefined()
    await create(owner.token, customer.id, { value: 10.123 }).expect(400)
    await create(owner.token, customer.id, { stageKey: 'stg_nope' }).expect(400)
    await create(owner.token, customer.id, { currency: 'XYZ' }).expect(400)
    await create(owner.token, '000000000000000000000000').expect(404)
  })

  it('edits a deal without changing its customer or stage', async () => {
    const { owner, customer } = await setup()
    const deal = await make(owner.token, customer.id)
    const res = await api().put(`/api/deals/${deal.id}`).set(bearer(owner.token))
      .send({ title: 'Renamed', value: 99, currency: 'USD', probability: 65, expectedCloseDate: '2027-03-01' }).expect(200)
    expect(res.body.deal).toMatchObject({ title: 'Renamed', value: 99, currency: 'USD', probability: 65, stageKey: D, customerId: customer.id })
    expect(res.body.deal.expectedCloseDate).toContain('2027-03-01')
  })

  it('lists with filters and pagination', async () => {
    const { owner, customer } = await setup()
    for (let i = 1; i <= 3; i++) await make(owner.token, customer.id, { title: `Deal ${i}`, value: i * 100 })
    const page = await api().get('/api/deals?limit=2&sort=value&order=asc').set(bearer(owner.token)).expect(200)
    expect(page.body.meta).toMatchObject({ total: 3, totalPages: 2 })
    expect(page.body.data.map((d: { value: number }) => d.value)).toEqual([100, 200])
    const found = await api().get('/api/deals?q=deal 3').set(bearer(owner.token)).expect(200)
    expect(found.body.meta.total).toBe(1)
    const byCustomer = await api().get(`/api/deals?customerId=${customer.id}`).set(bearer(owner.token)).expect(200)
    expect(byCustomer.body.meta.total).toBe(3)
  })
})

describe('board and moving', () => {
  it('groups open deals by stage with exact counts and per-currency totals', async () => {
    const { owner, customer } = await setup()
    await make(owner.token, customer.id, { value: 100 })
    await make(owner.token, customer.id, { value: 50.25 })
    await make(owner.token, customer.id, { value: 20, currency: 'USD', stageKey: P })

    const stages = await board(owner.token)
    expect(stages.map((s: { key: string }) => s.key)).toEqual([D, P, 'stg_negotiation'])
    expect(stages[0]).toMatchObject({ count: 2, totals: [{ currency: 'ETB', value: 150.25 }] })
    expect(stages[1]).toMatchObject({ count: 1, totals: [{ currency: 'USD', value: 20 }] })
    expect(stages[2]).toMatchObject({ count: 0, totals: [], deals: [] })
  })

  it('returns a page per column but the true count', async () => {
    const { owner, customer } = await setup()
    for (let i = 0; i < 3; i++) await make(owner.token, customer.id, { title: `Deal ${i}` })
    const stages = await board(owner.token, '?perStage=2')
    expect(stages[0].count).toBe(3)
    expect(stages[0].deals).toHaveLength(2)
  })

  it('reorders inside a stage and moves between stages', async () => {
    const { owner, customer } = await setup()
    const [d1, d2, d3] = [await make(owner.token, customer.id, { title: 'One' }), await make(owner.token, customer.id, { title: 'Two' }), await make(owner.token, customer.id, { title: 'Three' })]

    await move(owner.token, d3.id, { stageKey: D, afterId: d1.id, beforeId: d2.id }).expect(200)
    expect(ids((await board(owner.token))[0])).toEqual([d1.id, d3.id, d2.id])

    const moved = await move(owner.token, d1.id, { stageKey: P }).expect(200)
    expect(moved.body.deal).toMatchObject({ stageKey: P, probability: 50 })
    const after = await board(owner.token)
    expect(ids(after[0])).toEqual([d3.id, d2.id])
    expect(ids(after[1])).toEqual([d1.id])

    await move(owner.token, d2.id, { stageKey: P, beforeId: d1.id }).expect(200)
    expect(ids((await board(owner.token))[1])).toEqual([d2.id, d1.id])
  })

  it('renumbers a column when there is no room between two cards', async () => {
    const { owner, customer } = await setup()
    const [a, b, c] = [await make(owner.token, customer.id), await make(owner.token, customer.id), await make(owner.token, customer.id)]
    await Deal.updateOne({ _id: a.id }, { position: 1 })
    await Deal.updateOne({ _id: b.id }, { position: 1 + Number.EPSILON })

    await move(owner.token, c.id, { stageKey: D, afterId: a.id, beforeId: b.id }).expect(200)
    expect(ids((await board(owner.token))[0])).toEqual([a.id, c.id, b.id])
  })

  it('rejects bad moves', async () => {
    const { owner, customer } = await setup()
    const deal = await make(owner.token, customer.id)
    await move(owner.token, deal.id, { stageKey: 'stg_nope' }).expect(400)
    await move(owner.token, deal.id, { stageKey: P, afterId: '000000000000000000000000' }).expect(400)
    await api().post(`/api/deals/${deal.id}/close`).set(bearer(owner.token)).send({ outcome: 'won' }).expect(200)
    await move(owner.token, deal.id, { stageKey: P }).expect(409)
  })
})

describe('closing deals', () => {
  it('requires a reason for lost, sets probability, and takes the deal off the board', async () => {
    const { owner, customer } = await setup()
    const lost = await make(owner.token, customer.id, { title: 'Lost one' })
    const won = await make(owner.token, customer.id, { title: 'Won one' })
    const close = (id: string, payload: object) => api().post(`/api/deals/${id}/close`).set(bearer(owner.token)).send(payload)

    const noReason = await close(lost.id, { outcome: 'lost' }).expect(400)
    expect(noReason.body.details.reason).toBeDefined()
    const l = await close(lost.id, { outcome: 'lost', reason: 'Price too high' }).expect(200)
    expect(l.body.deal).toMatchObject({ status: 'lost', probability: 0, closeReason: 'Price too high' })
    expect(l.body.deal.closedAt).toBeTruthy()
    const w = await close(won.id, { outcome: 'won' }).expect(200)
    expect(w.body.deal).toMatchObject({ status: 'won', probability: 100 })

    await close(won.id, { outcome: 'lost', reason: 'x' }).expect(409)
    expect((await board(owner.token))[0].count).toBe(0)
    expect((await api().get('/api/deals?status=lost').set(bearer(owner.token))).body.meta.total).toBe(1)
    expect((await api().get('/api/deals?status=won').set(bearer(owner.token))).body.meta.total).toBe(1)
  })

  it('reopens a closed deal into its stage', async () => {
    const { owner, customer } = await setup()
    const deal = await make(owner.token, customer.id, { stageKey: P })
    await api().post(`/api/deals/${deal.id}/close`).set(bearer(owner.token)).send({ outcome: 'lost', reason: 'Timing' }).expect(200)
    const reopened = await api().post(`/api/deals/${deal.id}/reopen`).set(bearer(owner.token)).expect(200)
    expect(reopened.body.deal).toMatchObject({ status: 'open', stageKey: P, probability: 50, closeReason: '' })
    expect(ids((await board(owner.token))[1])).toEqual([deal.id])
  })

  it('blocks deleting a customer who has open deals', async () => {
    const { owner, manager, customer } = await setup()
    const deal = await make(owner.token, customer.id)
    await api().delete(`/api/customers/${customer.id}`).set(bearer(manager.token)).expect(409)
    await api().post(`/api/deals/${deal.id}/close`).set(bearer(owner.token)).send({ outcome: 'won' }).expect(200)
    await api().delete(`/api/customers/${customer.id}`).set(bearer(manager.token)).expect(204)
  })
})

describe('deal permissions', () => {
  it('lets managers delete and assign, not reps, and keeps deletes soft', async () => {
    const { owner, manager, rep, customer } = await setup()
    await api().patch(`/api/customers/${customer.id}/assign`).set(bearer(manager.token)).send({ ownerId: rep.user.id }).expect(200)
    const deal = await make(rep.token, customer.id)

    await api().delete(`/api/deals/${deal.id}`).set(bearer(rep.token)).expect(403)
    await api().patch(`/api/deals/${deal.id}/assign`).set(bearer(rep.token)).send({ ownerId: rep.user.id }).expect(403)
    const assigned = await api().patch(`/api/deals/${deal.id}/assign`).set(bearer(manager.token)).send({ ownerId: owner.user.id }).expect(200)
    expect(assigned.body.deal.ownerId).toBe(owner.user.id)
    await api().get(`/api/deals/${deal.id}`).set(bearer(rep.token)).expect(404)

    await api().delete(`/api/deals/${deal.id}`).set(bearer(manager.token)).expect(204)
    await api().get(`/api/deals/${deal.id}`).set(bearer(owner.token)).expect(404)
    expect((await Deal.findById(deal.id))?.deletedAt).toBeTruthy()
  })

  it('shows a rep only their own deals, whatever the query says', async () => {
    const { owner, manager, rep, customer } = await setup()
    await api().patch(`/api/customers/${customer.id}/assign`).set(bearer(manager.token)).send({ ownerId: rep.user.id }).expect(200)
    await create(rep.token, customer.id, { title: 'Rep deal' }).expect(201)
    const theirs = await make(owner.token, customer.id, { title: 'Owner deal' })

    expect((await api().get('/api/deals').set(bearer(rep.token))).body.meta.total).toBe(1)
    expect((await api().get(`/api/deals?owner=${owner.user.id}`).set(bearer(rep.token))).body.meta.total).toBe(0)
    expect((await board(rep.token))[0].count).toBe(1)
    await api().get(`/api/deals/${theirs.id}`).set(bearer(rep.token)).expect(404)
    await move(rep.token, theirs.id, { stageKey: P }).expect(404)
    await api().post(`/api/deals/${theirs.id}/close`).set(bearer(rep.token)).send({ outcome: 'won' }).expect(404)
    expect((await api().get('/api/deals').set(bearer(manager.token))).body.meta.total).toBe(2)
  })

  it('stops a rep creating a deal for a customer they cannot see', async () => {
    const { rep, customer } = await setup()
    await create(rep.token, customer.id).expect(404)
  })
})

describe('deal tenant isolation', () => {
  it('keeps organizations apart', async () => {
    const a = await setup()
    const b = await registerAndLogin({ name: 'Other Owner' })
    const deal = await make(a.owner.token, a.customer.id)

    await create(b.token, a.customer.id).expect(404)
    expect((await api().get('/api/deals').set(bearer(b.token))).body.meta.total).toBe(0)
    expect((await board(b.token)).every((s: { count: number }) => s.count === 0)).toBe(true)
    await api().get(`/api/deals/${deal.id}`).set(bearer(b.token)).expect(404)
    await api().put(`/api/deals/${deal.id}`).set(bearer(b.token)).send({ title: 'Hijack', value: 1 }).expect(404)
    await move(b.token, deal.id, { stageKey: P }).expect(404)
    await api().post(`/api/deals/${deal.id}/close`).set(bearer(b.token)).send({ outcome: 'won' }).expect(404)
    await api().post(`/api/deals/${deal.id}/reopen`).set(bearer(b.token)).expect(404)
    await api().patch(`/api/deals/${deal.id}/assign`).set(bearer(b.token)).send({ ownerId: b.user.id }).expect(404)
    await api().delete(`/api/deals/${deal.id}`).set(bearer(b.token)).expect(404)
  })
})
