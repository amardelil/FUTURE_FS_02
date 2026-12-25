import { describe, expect, it } from 'vitest'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const get = (token: string) => api().get('/api/pipeline/stages').set(bearer(token))
const put = (token: string, stages: object[]) => api().put('/api/pipeline/stages').set(bearer(token)).send({ stages })

async function setup() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const admin = await addMember(owner.organization.id, 'admin')
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz' }).expect(201)).body.customer
  return { owner, admin, manager, rep, customer }
}

describe('pipeline stages', () => {
  it('starts every organization with the default stages, visible to everyone', async () => {
    const t = await setup()
    for (const who of [t.owner, t.admin, t.manager, t.rep]) {
      const res = await get(who.token).expect(200)
      expect(res.body.stages).toEqual([
        { key: 'stg_discovery', name: 'Discovery', probability: 20 },
        { key: 'stg_proposal', name: 'Proposal', probability: 50 },
        { key: 'stg_negotiation', name: 'Negotiation', probability: 75 },
      ])
    }
  })

  it('lets only admins and owners change them', async () => {
    const t = await setup()
    const stages = [{ key: 'stg_discovery', name: 'Discovery', probability: 20 }]
    await put(t.manager.token, stages).expect(403)
    await put(t.rep.token, stages).expect(403)
    await put(t.admin.token, stages).expect(200)
    await put(t.owner.token, stages).expect(200)
  })

  it('renames, reorders, and adds stages while keeping keys', async () => {
    const t = await setup()
    const res = await put(t.owner.token, [
      { key: 'stg_negotiation', name: 'Closing', probability: 90 },
      { key: 'stg_discovery', name: 'First call', probability: 10 },
      { name: 'Contract', probability: 95 },
    ]).expect(200)

    expect(res.body.stages.map((s: { name: string }) => s.name)).toEqual(['Closing', 'First call', 'Contract'])
    expect(res.body.stages[0].key).toBe('stg_negotiation')
    expect(res.body.stages[2].key).toMatch(/^stg_[0-9a-f]{8}$/)
    expect((await get(t.rep.token)).body.stages).toEqual(res.body.stages)
  })

  it('keeps deals working after a rename', async () => {
    const t = await setup()
    const deal = (await api().post('/api/deals').set(bearer(t.owner.token)).send({ customerId: t.customer.id, title: 'Order', value: 10 }).expect(201)).body.deal
    await put(t.owner.token, [
      { key: 'stg_discovery', name: 'Renamed', probability: 20 },
      { key: 'stg_proposal', name: 'Proposal', probability: 50 },
    ]).expect(200)
    const board = (await api().get('/api/deals/board').set(bearer(t.owner.token))).body.stages
    expect(board[0]).toMatchObject({ name: 'Renamed', count: 1 })
    expect(board[0].deals[0].id).toBe(deal.id)
  })

  it('refuses to remove a stage that still has open deals, but allows an empty one', async () => {
    const t = await setup()
    await api().post('/api/deals').set(bearer(t.owner.token)).send({ customerId: t.customer.id, title: 'Order', value: 10 }).expect(201)
    const blocked = await put(t.owner.token, [
      { key: 'stg_proposal', name: 'Proposal', probability: 50 },
      { key: 'stg_negotiation', name: 'Negotiation', probability: 75 },
    ]).expect(409)
    expect(blocked.body.message).toContain('Discovery')

    await put(t.owner.token, [
      { key: 'stg_discovery', name: 'Discovery', probability: 20 },
      { key: 'stg_proposal', name: 'Proposal', probability: 50 },
    ]).expect(200)
  })

  it('validates the list', async () => {
    const t = await setup()
    await put(t.owner.token, []).expect(400)
    await put(t.owner.token, [{ name: 'A', probability: 10 }, { name: 'a', probability: 20 }]).expect(400)
    await put(t.owner.token, [{ name: 'A', probability: 101 }]).expect(400)
    await put(t.owner.token, [{ key: 'stg_unknown', name: 'A', probability: 10 }]).expect(400)
    await put(t.owner.token, Array.from({ length: 11 }, (_, i) => ({ name: `S${i}`, probability: 10 }))).expect(400)
  })

  it('keeps organizations apart', async () => {
    const a = await setup()
    const b = await registerAndLogin({ name: 'Other' })
    await put(a.owner.token, [{ key: 'stg_discovery', name: 'Only A', probability: 5 }]).expect(200)
    expect((await get(b.token)).body.stages).toHaveLength(3)
  })
})
