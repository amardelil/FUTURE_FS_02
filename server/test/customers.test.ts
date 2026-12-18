import { describe, expect, it } from 'vitest'
import { Customer } from '../src/models/Customer.js'
import { User } from '../src/models/User.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const body = {
  name: 'Almaz Tesfaye',
  company: 'Almaz Foods',
  email: 'almaz@foods.com',
  tags: ['VIP', 'vip', 'wholesale'],
  contacts: [{ name: 'Bekele', title: 'Buyer' }],
}
const create = (token: string, over: object = {}) => api().post('/api/customers').set(bearer(token)).send({ ...body, ...over })

async function team() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  const rep2 = await addMember(owner.organization.id, 'rep')
  return { owner, manager, rep, rep2 }
}

describe('customers', () => {
  it('creates a customer, normalizes tags, and keeps contacts', async () => {
    const { owner } = await team()
    const res = await create(owner.token).expect(201)
    expect(res.body.customer).toMatchObject({ name: 'Almaz Tesfaye', tags: ['vip', 'wholesale'], ownerId: owner.user.id })
    expect(res.body.customer.contacts).toEqual([{ name: 'Bekele', email: '', phone: '', title: 'Buyer' }])

    const list = await api().get('/api/customers?tag=VIP').set(bearer(owner.token)).expect(200)
    expect(list.body.meta.total).toBe(1)
    const tags = await api().get('/api/customers/tags').set(bearer(owner.token)).expect(200)
    expect(tags.body.data).toEqual([{ tag: 'vip', count: 1 }, { tag: 'wholesale', count: 1 }])
  })

  it('validates input', async () => {
    const { owner } = await team()
    const res = await create(owner.token, { name: 'A', email: 'not-an-email' }).expect(400)
    expect(res.body.details.name).toBeDefined()
    expect(res.body.details.email).toBeDefined()
  })

  it('updates and searches', async () => {
    const { owner } = await team()
    const id = (await create(owner.token).expect(201)).body.customer.id
    const updated = await api().put(`/api/customers/${id}`).set(bearer(owner.token)).send({ ...body, name: 'Almaz Updated', tags: [] }).expect(200)
    expect(updated.body.customer.name).toBe('Almaz Updated')
    const found = await api().get('/api/customers?q=updated').set(bearer(owner.token)).expect(200)
    expect(found.body.meta.total).toBe(1)
    const none = await api().get('/api/customers?q=zzz').set(bearer(owner.token)).expect(200)
    expect(none.body.meta.total).toBe(0)
  })

  it('soft deletes: managers only, and the record is kept', async () => {
    const { owner, manager, rep } = await team()
    const id = (await create(rep.token).expect(201)).body.customer.id
    await api().delete(`/api/customers/${id}`).set(bearer(rep.token)).expect(403)
    await api().delete(`/api/customers/${id}`).set(bearer(manager.token)).expect(204)

    await api().get(`/api/customers/${id}`).set(bearer(owner.token)).expect(404)
    const list = await api().get('/api/customers').set(bearer(owner.token)).expect(200)
    expect(list.body.meta.total).toBe(0)
    const stored = await Customer.findById(id)
    expect(stored?.deletedAt).toBeTruthy()
  })

  it('shows a rep only their own customers, whatever the query says', async () => {
    const { owner, manager, rep, rep2 } = await team()
    const mine = (await create(rep.token, { name: 'Rep One Customer' }).expect(201)).body.customer
    const theirs = (await create(rep2.token, { name: 'Rep Two Customer' }).expect(201)).body.customer

    const repList = await api().get('/api/customers').set(bearer(rep.token)).expect(200)
    expect(repList.body.data.map((c: { id: string }) => c.id)).toEqual([mine.id])

    const sneaky = await api().get(`/api/customers?owner=${rep2.user.id}`).set(bearer(rep.token)).expect(200)
    expect(sneaky.body.meta.total).toBe(0)
    await api().get(`/api/customers/${theirs.id}`).set(bearer(rep.token)).expect(404)
    await api().put(`/api/customers/${theirs.id}`).set(bearer(rep.token)).send(body).expect(404)
    await api().get(`/api/customers/${theirs.id}/timeline`).set(bearer(rep.token)).expect(404)

    const all = await api().get('/api/customers').set(bearer(manager.token)).expect(200)
    expect(all.body.meta.total).toBe(2)
    const filtered = await api().get(`/api/customers?owner=${rep2.user.id}`).set(bearer(owner.token)).expect(200)
    expect(filtered.body.data.map((c: { id: string }) => c.id)).toEqual([theirs.id])
  })

  it('lets managers assign, and only to active members of the same team', async () => {
    const { owner, manager, rep } = await team()
    const id = (await create(owner.token).expect(201)).body.customer.id
    const assign = (token: string, ownerId: string) =>
      api().patch(`/api/customers/${id}/assign`).set(bearer(token)).send({ ownerId })

    await assign(rep.token, rep.user.id).expect(403)
    await api().get(`/api/customers/${id}`).set(bearer(rep.token)).expect(404)

    const ok = await assign(manager.token, rep.user.id).expect(200)
    expect(ok.body.customer.ownerId).toBe(rep.user.id)
    await api().get(`/api/customers/${id}`).set(bearer(rep.token)).expect(200)

    const stranger = await registerAndLogin()
    await assign(manager.token, stranger.user.id).expect(404)
    await User.updateOne({ _id: rep.user._id }, { isActive: false })
    await assign(manager.token, rep.user.id).expect(404)
  })
})

describe('customer tenant isolation', () => {
  it('keeps organizations apart', async () => {
    const a = await registerAndLogin({ name: 'Owner A' })
    const b = await registerAndLogin({ name: 'Owner B' })
    const id = (await create(a.token).expect(201)).body.customer.id

    const list = await api().get('/api/customers').set(bearer(b.token)).expect(200)
    expect(list.body.meta.total).toBe(0)
    await api().get(`/api/customers/${id}`).set(bearer(b.token)).expect(404)
    await api().put(`/api/customers/${id}`).set(bearer(b.token)).send(body).expect(404)
    await api().delete(`/api/customers/${id}`).set(bearer(b.token)).expect(404)
    await api().patch(`/api/customers/${id}/assign`).set(bearer(b.token)).send({ ownerId: b.user.id }).expect(404)
    await api().get(`/api/customers/${id}/timeline`).set(bearer(b.token)).expect(404)
    const tags = await api().get('/api/customers/tags').set(bearer(b.token)).expect(200)
    expect(tags.body.data).toEqual([])
  })
})