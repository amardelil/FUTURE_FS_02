import { describe, expect, it } from 'vitest'
import { Task } from '../src/models/Task.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString()

interface Item { id: string; kind: string; subject: string; actorName: string; refType: string; readAt: string | null }
const inbox = async (token: string, query = '') =>
  (await api().get(`/api/notifications${query}`).set(bearer(token)).expect(200)).body as { data: Item[]; unread: number }

async function setup() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  return { owner, manager, rep }
}

describe('assignment notifications', () => {
  it('tells the assignee, never the person who assigned', async () => {
    const { owner, manager, rep } = await setup()
    const lead = (await api().post('/api/leads').set(bearer(owner.token)).send({ name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme' }).expect(201)).body.lead
    const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz Tesfaye' }).expect(201)).body.customer
    const deal = (await api().post('/api/deals').set(bearer(owner.token)).send({ customerId: customer.id, title: 'Big order', value: 10 }).expect(201)).body.deal
    const task = (await api().post('/api/tasks').set(bearer(owner.token)).send({ title: 'Prepare quote', dueAt: inDays(2) }).expect(201)).body.task
    const to = { ownerId: rep.user.id }
    await api().patch(`/api/leads/${lead.id}/assign`).set(bearer(manager.token)).send(to).expect(200)
    await api().patch(`/api/customers/${customer.id}/assign`).set(bearer(manager.token)).send(to).expect(200)
    await api().patch(`/api/deals/${deal.id}/assign`).set(bearer(manager.token)).send(to).expect(200)
    await api().patch(`/api/tasks/${task.id}/assign`).set(bearer(manager.token)).send(to).expect(200)
    const mine = await inbox(rep.token)
    expect(mine.unread).toBe(4)
    expect(mine.data.map((n) => [n.kind, n.subject, n.refType]).sort()).toEqual([
      ['customer_assigned', 'Almaz Tesfaye', 'customer'],
      ['deal_assigned', 'Big order', 'deal'],
      ['lead_assigned', 'Sara Bekele', 'lead'],
      ['task_assigned', 'Prepare quote', 'task'],
    ])
    expect(mine.data.every((n) => n.actorName === manager.user.name)).toBe(true)
    expect((await inbox(manager.token)).data).toEqual([])
  })

  it('does not notify someone who assigns to themselves, and notifies on assignment at creation', async () => {
    const { owner, manager, rep } = await setup()
    await api().post('/api/tasks').set(bearer(owner.token)).send({ title: 'For myself', dueAt: inDays(1), assigneeId: owner.user.id }).expect(201)
    expect((await inbox(owner.token)).data).toEqual([])
    await api().post('/api/tasks').set(bearer(manager.token)).send({ title: 'For the rep', dueAt: inDays(1), assigneeId: rep.user.id }).expect(201)
    expect((await inbox(rep.token)).data.map((n) => n.kind)).toEqual(['task_assigned'])
  })
})

describe('overdue notifications', () => {
  it('creates one per deadline when the bell checks in, and again after a reschedule', async () => {
    const { rep } = await setup()
    const task = (await api().post('/api/tasks').set(bearer(rep.token)).send({ title: 'Chase payment', dueAt: inDays(2) }).expect(201)).body.task
    expect((await inbox(rep.token)).data).toEqual([])
    await Task.updateOne({ _id: task.id }, { dueAt: new Date(Date.now() - 2 * 86_400_000) })
    const first = await inbox(rep.token)
    expect(first.data.map((n) => [n.kind, n.subject])).toEqual([['task_overdue', 'Chase payment']])
    expect((await inbox(rep.token)).data).toHaveLength(1)
    await Task.updateOne({ _id: task.id }, { dueAt: new Date(Date.now() - 86_400_000) })
    expect((await inbox(rep.token)).data).toHaveLength(2)
  })

  it('does not alert for finished tasks, and covers overdue prospect follow-ups', async () => {
    const { rep } = await setup()
    const task = (await api().post('/api/tasks').set(bearer(rep.token)).send({ title: 'Done already', dueAt: inDays(-1) }).expect(201)).body.task
    await api().patch(`/api/tasks/${task.id}/complete`).set(bearer(rep.token)).send({ completed: true }).expect(200)
    const lead = (await api().post('/api/leads').set(bearer(rep.token)).send({ name: 'Sara Bekele', email: 'sara@acme.com', company: 'Acme' }).expect(201)).body.lead
    await api().post('/api/follow-ups').set(bearer(rep.token)).send({ leadId: lead.id, scheduledAt: inDays(-1) }).expect(201)
    const items = (await inbox(rep.token)).data
    expect(items.map((n) => [n.kind, n.subject])).toEqual([['followup_overdue', 'Sara Bekele']])
  })
})

describe('reading notifications', () => {
  it('marks one or all as read, and can list only the unread', async () => {
    const { manager, rep } = await setup()
    for (const title of ['One', 'Two', 'Three']) {
      await api().post('/api/tasks').set(bearer(manager.token)).send({ title, dueAt: inDays(1), assigneeId: rep.user.id }).expect(201)
    }
    const all = await inbox(rep.token)
    expect(all.unread).toBe(3)
    await api().patch(`/api/notifications/${all.data[0]?.id}/read`).set(bearer(rep.token)).expect(204)
    expect((await inbox(rep.token)).unread).toBe(2)
    expect((await inbox(rep.token, '?unread=true')).data).toHaveLength(2)
    await api().post('/api/notifications/read-all').set(bearer(rep.token)).expect(204)
    const after = await inbox(rep.token)
    expect(after.unread).toBe(0)
    expect(after.data).toHaveLength(3)
    expect((await inbox(rep.token, '?unread=true')).data).toEqual([])
  })

  it('keeps notifications private to their owner and organization', async () => {
    const { manager, rep } = await setup()
    await api().post('/api/tasks').set(bearer(manager.token)).send({ title: 'Secret', dueAt: inDays(1), assigneeId: rep.user.id }).expect(201)
    const id = (await inbox(rep.token)).data[0]?.id
    await api().patch(`/api/notifications/${id}/read`).set(bearer(manager.token)).expect(404)
    const stranger = await registerAndLogin({ name: 'Other' })
    await api().patch(`/api/notifications/${id}/read`).set(bearer(stranger.token)).expect(404)
    expect((await inbox(stranger.token)).data).toEqual([])
    expect((await inbox(rep.token)).unread).toBe(1)
  })
})
