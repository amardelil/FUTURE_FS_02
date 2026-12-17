import { describe, expect, it } from 'vitest'
import { Activity } from '../src/models/Activity.js'
import { Invite } from '../src/models/Invite.js'
import { Lead } from '../src/models/Lead.js'
import { Organization } from '../src/models/Organization.js'
import { User } from '../src/models/User.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

async function platformAdmin() {
  const admin = await registerAndLogin({ name: 'Platform Admin' })
  await User.updateOne({ _id: admin.user.id }, { role: 'admin' })
  return admin
}

const leadBody = { name: 'Lead', email: 'lead@example.com', company: 'Co' }

describe('platform admin removing accounts', () => {
  it('keeps the organization and hands records to the owner when a member is removed', async () => {
    const admin = await platformAdmin()
    const owner = await registerAndLogin({ name: 'Victim Owner' })
    const rep = await addMember(owner.organization.id, 'rep')
    await api().post('/api/leads').set(bearer(rep.token)).send({ ...leadBody, name: 'Rep Lead' }).expect(201)

    await api().delete(`/api/admin/users/${rep.user.id}`).set(bearer(admin.token)).expect(204)

    expect(await Organization.countDocuments({ _id: owner.organization.id })).toBe(1)
    const lead = await Lead.findOne({ name: 'Rep Lead' })
    expect(String(lead?.owner)).toBe(owner.user.id)
    expect(await User.exists({ _id: rep.user._id })).toBeNull()
  })

  it('removes the whole organization when its owner is removed', async () => {
    const admin = await platformAdmin()
    const owner = await registerAndLogin({ name: 'Victim Owner' })
    const rep = await addMember(owner.organization.id, 'rep')
    await api().post('/api/leads').set(bearer(owner.token)).send(leadBody).expect(201)
    await api().post('/api/team/invites').set(bearer(owner.token)).send({ email: 'pending@example.com', role: 'rep' }).expect(201)

    await api().delete(`/api/admin/users/${owner.user.id}`).set(bearer(admin.token)).expect(204)

    expect(await Organization.countDocuments({ _id: owner.organization.id })).toBe(0)
    expect(await User.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await Lead.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await Activity.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await Invite.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await User.exists({ _id: rep.user._id })).toBeNull()
  })

  it('does not let a normal owner use the admin endpoints', async () => {
    const owner = await registerAndLogin()
    await api().delete(`/api/admin/users/${owner.user.id}`).set(bearer(owner.token)).expect(403)
  })
})