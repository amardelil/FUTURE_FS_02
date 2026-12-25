import { describe, expect, it } from 'vitest'
import { Notification } from '../src/models/Notification.js'
import { Task } from '../src/models/Task.js'
import { User } from '../src/models/User.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const due = () => new Date(Date.now() + 86_400_000).toISOString()

describe('platform admin removing accounts', () => {
  it('removes tasks and notifications with an organization, and reassigns a removed member’s tasks', async () => {
    const admin = await registerAndLogin({ name: 'Platform Admin' })
    await User.updateOne({ _id: admin.user.id }, { role: 'admin' })
    const owner = await registerAndLogin({ name: 'Victim' })
    const rep = await addMember(owner.organization.id, 'rep')
    await api().post('/api/tasks').set(bearer(owner.token)).send({ title: 'For rep', dueAt: due(), assigneeId: rep.user.id }).expect(201)
    await api().delete(`/api/admin/users/${rep.user.id}`).set(bearer(admin.token)).expect(204)
    expect((await Task.findOne({ title: 'For rep' }))?.owner.toString()).toBe(owner.user.id)
    expect(await Notification.countDocuments({ userId: rep.user.id })).toBe(0)
    await api().delete(`/api/admin/users/${owner.user.id}`).set(bearer(admin.token)).expect(204)
    expect(await Task.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await Notification.countDocuments({ organizationId: owner.organization.id })).toBe(0)
  })
})
