import { describe, expect, it } from 'vitest'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString()
const make = (token: string, body: object = {}) =>
  api().post('/api/tasks').set(bearer(token)).send({ title: 'Call Almaz', dueAt: inDays(2), ...body })
const created = async (token: string, body: object = {}) => (await make(token, body).expect(201)).body.task
const list = async (token: string, query = '') => (await api().get(`/api/tasks${query}`).set(bearer(token)).expect(200)).body

async function setup() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  const rep2 = await addMember(owner.organization.id, 'rep')
  const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz Tesfaye' }).expect(201)).body.customer
  return { owner, manager, rep, rep2, customer }
}

describe('tasks', () => {
  it('creates a task assigned to yourself, with a derived overdue flag', async () => {
    const { rep } = await setup()
    const task = await created(rep.token, { priority: 'high', notes: 'Bring samples' })
    expect(task).toMatchObject({ title: 'Call Almaz', priority: 'high', notes: 'Bring samples', ownerId: rep.user.id, completedAt: null, overdue: false })
    const late = await created(rep.token, { title: 'Late one', dueAt: inDays(-1) })
    expect(late.overdue).toBe(true)
  })

  it('validates input', async () => {
    const { rep } = await setup()
    const bad = await make(rep.token, { title: 'x', dueAt: 'not a date' }).expect(400)
    expect(bad.body.details.title).toBeDefined()
    expect(bad.body.details.dueAt).toBeDefined()
    await make(rep.token, { priority: 'urgent' }).expect(400)
    await make(rep.token, { dueAt: undefined }).expect(400)
  })

  it('links to a customer or a deal, and a deal brings its customer', async () => {
    const { owner, customer } = await setup()
    const forCustomer = await created(owner.token, { customerId: customer.id })
    expect(forCustomer).toMatchObject({ customerId: customer.id, customerName: 'Almaz Tesfaye', dealTitle: '' })
    const deal = (await api().post('/api/deals').set(bearer(owner.token)).send({ customerId: customer.id, title: 'Big order', value: 10 }).expect(201)).body.deal
    const forDeal = await created(owner.token, { dealId: deal.id })
    expect(forDeal).toMatchObject({ dealId: deal.id, dealTitle: 'Big order', customerId: customer.id, customerName: 'Almaz Tesfaye' })
    await make(owner.token, { customerId: '000000000000000000000000' }).expect(404)
    await make(owner.token, { dealId: '000000000000000000000000' }).expect(404)
  })

  it('filters by status, sorts by due date, searches, and paginates', async () => {
    const { owner } = await setup()
    const soon = await created(owner.token, { title: 'Soon', dueAt: inDays(1) })
    const later = await created(owner.token, { title: 'Later', dueAt: inDays(5), priority: 'low' })
    const late = await created(owner.token, { title: 'Late', dueAt: inDays(-2) })
    await api().patch(`/api/tasks/${soon.id}/complete`).set(bearer(owner.token)).send({ completed: true }).expect(200)
    expect((await list(owner.token)).data.map((t: { title: string }) => t.title)).toEqual(['Late', 'Later'])
    expect((await list(owner.token, '?status=overdue')).data.map((t: { id: string }) => t.id)).toEqual([late.id])
    expect((await list(owner.token, '?status=done')).data.map((t: { id: string }) => t.id)).toEqual([soon.id])
    expect((await list(owner.token, '?status=all')).meta.total).toBe(3)
    expect((await list(owner.token, '?priority=low')).data.map((t: { id: string }) => t.id)).toEqual([later.id])
    expect((await list(owner.token, '?q=lat&status=all')).meta.total).toBe(2)
    const page = await list(owner.token, '?status=all&limit=2&page=2')
    expect(page.data).toHaveLength(1)
    expect(page.meta.totalPages).toBe(2)
  })

  it('completes and reopens, and writes a timeline event only when linked to a customer', async () => {
    const { owner, customer } = await setup()
    const linked = await created(owner.token, { customerId: customer.id, title: 'Send contract' })
    const loose = await created(owner.token, { title: 'Buy stamps' })
    const done = await api().patch(`/api/tasks/${linked.id}/complete`).set(bearer(owner.token)).send({ completed: true }).expect(200)
    expect(done.body.task.completedAt).toBeTruthy()
    await api().patch(`/api/tasks/${linked.id}/complete`).set(bearer(owner.token)).send({ completed: true }).expect(200)
    await api().patch(`/api/tasks/${loose.id}/complete`).set(bearer(owner.token)).send({ completed: true }).expect(200)
    const timeline = (await api().get(`/api/customers/${customer.id}/timeline`).set(bearer(owner.token))).body.data
    expect(timeline.filter((e: { type: string }) => e.type === 'task_completed')).toHaveLength(1)
    expect(timeline[0].meta).toMatchObject({ title: 'Send contract' })
    const reopened = await api().patch(`/api/tasks/${linked.id}/complete`).set(bearer(owner.token)).send({ completed: false }).expect(200)
    expect(reopened.body.task.completedAt).toBeNull()
  })

  it('edits and deletes', async () => {
    const { rep } = await setup()
    const task = await created(rep.token)
    const edited = await api().put(`/api/tasks/${task.id}`).set(bearer(rep.token)).send({ title: 'Renamed', dueAt: inDays(9), priority: 'low' }).expect(200)
    expect(edited.body.task).toMatchObject({ title: 'Renamed', priority: 'low' })
    await api().delete(`/api/tasks/${task.id}`).set(bearer(rep.token)).expect(204)
    expect((await list(rep.token, '?status=all')).meta.total).toBe(0)
  })

  it('counts open, overdue, and due-soon tasks', async () => {
    const { owner } = await setup()
    await created(owner.token, { dueAt: inDays(1) })
    await created(owner.token, { dueAt: inDays(30) })
    await created(owner.token, { dueAt: inDays(-1) })
    const done = await created(owner.token, { dueAt: inDays(-3) })
    await api().patch(`/api/tasks/${done.id}/complete`).set(bearer(owner.token)).send({ completed: true }).expect(200)
    const summary = await api().get('/api/tasks/summary').set(bearer(owner.token)).expect(200)
    expect(summary.body).toEqual({ open: 3, overdue: 1, dueSoon: 1 })
  })
})

describe('task assignment and scope', () => {
  it('lets only managers assign other people, on create or later', async () => {
    const { manager, rep, rep2 } = await setup()
    await make(rep.token, { assigneeId: rep2.user.id }).expect(403)
    await make(rep.token, { assigneeId: rep.user.id }).expect(201)
    const task = await created(manager.token, { assigneeId: rep.user.id })
    expect(task.ownerId).toBe(rep.user.id)
    await api().patch(`/api/tasks/${task.id}/assign`).set(bearer(rep.token)).send({ ownerId: rep2.user.id }).expect(403)
    const moved = await api().patch(`/api/tasks/${task.id}/assign`).set(bearer(manager.token)).send({ ownerId: rep2.user.id }).expect(200)
    expect(moved.body.task.ownerId).toBe(rep2.user.id)
    await make(manager.token, { assigneeId: '000000000000000000000000' }).expect(404)
  })

  it('shows a rep only their own tasks, whatever the query says', async () => {
    const { owner, manager, rep, rep2 } = await setup()
    const mine = await created(rep.token, { title: 'Mine' })
    const theirs = await created(rep2.token, { title: 'Theirs' })
    expect((await list(rep.token)).data.map((t: { id: string }) => t.id)).toEqual([mine.id])
    expect((await list(rep.token, `?owner=${rep2.user.id}`)).meta.total).toBe(0)
    await api().put(`/api/tasks/${theirs.id}`).set(bearer(rep.token)).send({ title: 'Hijack', dueAt: inDays(1) }).expect(404)
    await api().patch(`/api/tasks/${theirs.id}/complete`).set(bearer(rep.token)).send({ completed: true }).expect(404)
    await api().delete(`/api/tasks/${theirs.id}`).set(bearer(rep.token)).expect(404)
    expect((await list(manager.token)).meta.total).toBe(2)
    expect((await list(owner.token, `?owner=${rep2.user.id}`)).data.map((t: { id: string }) => t.id)).toEqual([theirs.id])
  })

  it('keeps organizations apart', async () => {
    const a = await setup()
    const b = await registerAndLogin({ name: 'Other' })
    const task = await created(a.owner.token, { customerId: a.customer.id })
    await make(b.token, { customerId: a.customer.id }).expect(404)
    expect((await list(b.token, '?status=all')).meta.total).toBe(0)
    await api().put(`/api/tasks/${task.id}`).set(bearer(b.token)).send({ title: 'Hijack', dueAt: inDays(1) }).expect(404)
    await api().patch(`/api/tasks/${task.id}/complete`).set(bearer(b.token)).send({ completed: true }).expect(404)
    await api().patch(`/api/tasks/${task.id}/assign`).set(bearer(b.token)).send({ ownerId: b.user.id }).expect(404)
    await api().delete(`/api/tasks/${task.id}`).set(bearer(b.token)).expect(404)
    expect((await api().get('/api/tasks/summary').set(bearer(b.token))).body).toEqual({ open: 0, overdue: 0, dueSoon: 0 })
  })
})
