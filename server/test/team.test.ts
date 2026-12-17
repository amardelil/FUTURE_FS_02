import { describe, expect, it } from 'vitest'
import { Invite } from '../src/models/Invite.js'
import { addMember, api, bearer, registerAndLogin } from './helpers.js'

const tokenFrom = (url: string) => url.split('/#/invite/')[1] as string
const invite = (token: string, email: string, role: string) =>
  api().post('/api/team/invites').set(bearer(token)).send({ email, role })

async function org() {
  const owner = await registerAndLogin({ name: 'Owner' })
  const admin = await addMember(owner.organization.id, 'admin')
  const manager = await addMember(owner.organization.id, 'manager')
  const rep = await addMember(owner.organization.id, 'rep')
  return { owner, admin, manager, rep }
}

describe('invites', () => {
  it('creates a single-use link and stores only its hash', async () => {
    const { owner } = await org()
    const res = await invite(owner.token, 'new@example.com', 'rep').expect(201)
    expect(res.body.inviteUrl).toContain('/#/invite/')
    expect(res.body.emailSent).toBe(false)
    expect(res.body.invite.tokenHash).toBeUndefined()

    const token = tokenFrom(res.body.inviteUrl)
    const stored = await Invite.findOne({ email: 'new@example.com' })
    expect(stored?.tokenHash).toHaveLength(64)
    expect(stored?.tokenHash).not.toContain(token)

    const list = await api().get('/api/team/invites').set(bearer(owner.token)).expect(200)
    expect(list.body.data).toHaveLength(1)
    expect(JSON.stringify(list.body)).not.toContain(token)
  })

  it('lets the invited person join with the assigned role, once', async () => {
    const { owner } = await org()
    const token = tokenFrom((await invite(owner.token, 'join@example.com', 'rep').expect(201)).body.inviteUrl)

    const preview = await api().get(`/api/invites/${token}`).expect(200)
    expect(preview.body).toMatchObject({ email: 'join@example.com', role: 'rep', organizationName: owner.organization.name })

    const accepted = await api().post('/api/invites/accept').send({ token, name: 'New Rep', password: 'password123' }).expect(201)
    expect(accepted.body.user.orgRole).toBe('rep')
    expect(accepted.body.organization.id).toBe(owner.organization.id)

    await api().post('/api/invites/accept').send({ token, name: 'Again', password: 'password123' }).expect(404)
    await api().get(`/api/invites/${token}`).expect(404)

    const login = await api().post('/api/auth/login').send({ email: 'join@example.com', password: 'password123' }).expect(200)
    const members = await api().get('/api/team/members').set(bearer(owner.token)).expect(200)
    expect(members.body.meta.total).toBe(5)
    expect(login.body.user.orgRole).toBe('rep')
  })

  it('rejects an expired link', async () => {
    const { owner } = await org()
    const token = tokenFrom((await invite(owner.token, 'late@example.com', 'rep').expect(201)).body.inviteUrl)
    await Invite.updateOne({ email: 'late@example.com' }, { expiresAt: new Date(Date.now() - 1000) })
    await api().get(`/api/invites/${token}`).expect(404)
    await api().post('/api/invites/accept').send({ token, name: 'Late', password: 'password123' }).expect(404)
  })

  it('rotates the link on resend and kills the old one', async () => {
    const { owner } = await org()
    const first = (await invite(owner.token, 'again@example.com', 'rep').expect(201)).body
    const second = (await api().post(`/api/team/invites/${first.invite.id}/resend`).set(bearer(owner.token)).expect(200)).body
    await api().get(`/api/invites/${tokenFrom(first.inviteUrl)}`).expect(404)
    await api().get(`/api/invites/${tokenFrom(second.inviteUrl)}`).expect(200)
  })

  it('makes a second invite to the same email replace the first', async () => {
    const { owner } = await org()
    const first = (await invite(owner.token, 'dup@example.com', 'rep').expect(201)).body
    const second = (await invite(owner.token, 'dup@example.com', 'manager').expect(201)).body
    await api().get(`/api/invites/${tokenFrom(first.inviteUrl)}`).expect(404)
    await api().get(`/api/invites/${tokenFrom(second.inviteUrl)}`).expect(200)
    const list = await api().get('/api/team/invites').set(bearer(owner.token)).expect(200)
    expect(list.body.data).toHaveLength(1)
  })

  it('cancels an invitation', async () => {
    const { owner } = await org()
    const created = (await invite(owner.token, 'cancel@example.com', 'rep').expect(201)).body
    await api().delete(`/api/team/invites/${created.invite.id}`).set(bearer(owner.token)).expect(204)
    await api().get(`/api/invites/${tokenFrom(created.inviteUrl)}`).expect(404)
  })

  it('refuses an email that already has an account', async () => {
    const { owner } = await org()
    const other = await registerAndLogin()
    await invite(owner.token, other.credentials.email, 'rep').expect(409)
  })

  it('enforces who may invite whom', async () => {
    const t = await org()
    await invite(t.admin.token, 'a@example.com', 'admin').expect(403)
    await invite(t.admin.token, 'b@example.com', 'manager').expect(201)
    await invite(t.owner.token, 'c@example.com', 'admin').expect(201)
    await invite(t.manager.token, 'd@example.com', 'rep').expect(403)
    await invite(t.rep.token, 'e@example.com', 'rep').expect(403)
    await invite(t.owner.token, 'f@example.com', 'owner').expect(400)
  })
})

describe('members', () => {
  it('shows the list to managers and above, not to reps', async () => {
    const t = await org()
    for (const who of [t.owner, t.admin, t.manager]) {
      const res = await api().get('/api/team/members').set(bearer(who.token)).expect(200)
      expect(res.body.meta.total).toBe(4)
      expect(JSON.stringify(res.body)).not.toContain('passwordHash')
    }
    await api().get('/api/team/members').set(bearer(t.rep.token)).expect(403)
    await api().get('/api/team/invites').set(bearer(t.manager.token)).expect(403)
  })

  it('changes roles within the rules', async () => {
    const t = await org()
    const patch = (token: string, id: string, body: object) =>
      api().patch(`/api/team/members/${id}`).set(bearer(token)).send(body)

    const ok = await patch(t.owner.token, t.rep.user.id, { orgRole: 'manager' }).expect(200)
    expect(ok.body.member.orgRole).toBe('manager')

    await patch(t.manager.token, t.rep.user.id, { orgRole: 'rep' }).expect(403)
    await patch(t.admin.token, t.owner.user.id, { orgRole: 'rep' }).expect(403)
    await patch(t.admin.token, t.owner.user.id, { isActive: false }).expect(403)
    await patch(t.owner.token, t.admin.user.id, { orgRole: 'owner' }).expect(400)
    await patch(t.owner.token, t.owner.user.id, { orgRole: 'rep' }).expect(400)
    await patch(t.owner.token, t.rep.user.id, {}).expect(400)

    const second = await addMember(t.owner.organization.id, 'admin')
    await patch(t.admin.token, second.user.id, { orgRole: 'rep' }).expect(403)
    await patch(t.admin.token, t.manager.user.id, { orgRole: 'admin' }).expect(403)
  })

  it('turns access off immediately and back on', async () => {
    const { owner } = await org()
    const token = tokenFrom((await invite(owner.token, 'temp@example.com', 'rep').expect(201)).body.inviteUrl)
    const joined = (await api().post('/api/invites/accept').send({ token, name: 'Temp', password: 'password123' }).expect(201)).body
    await api().get('/api/leads').set(bearer(joined.token)).expect(200)

    await api().patch(`/api/team/members/${joined.user.id}`).set(bearer(owner.token)).send({ isActive: false }).expect(200)
    await api().get('/api/leads').set(bearer(joined.token)).expect(401)
    const login = await api().post('/api/auth/login').send({ email: 'temp@example.com', password: 'password123' }).expect(403)
    expect(login.body.message).toContain('deactivated')

    await api().patch(`/api/team/members/${joined.user.id}`).set(bearer(owner.token)).send({ isActive: true }).expect(200)
    await api().get('/api/leads').set(bearer(joined.token)).expect(200)
  })
})

describe('team isolation', () => {
  it('keeps organizations apart', async () => {
    const a = await org()
    const b = await registerAndLogin({ name: 'Other Owner' })
    const created = (await invite(a.owner.token, 'x@example.com', 'rep').expect(201)).body

    const members = await api().get('/api/team/members').set(bearer(b.token)).expect(200)
    expect(members.body.meta.total).toBe(1)
    await api().patch(`/api/team/members/${a.rep.user.id}`).set(bearer(b.token)).send({ isActive: false }).expect(404)
    await api().delete(`/api/team/invites/${created.invite.id}`).set(bearer(b.token)).expect(404)
    await api().post(`/api/team/invites/${created.invite.id}/resend`).set(bearer(b.token)).expect(404)
    const list = await api().get('/api/team/invites').set(bearer(b.token)).expect(200)
    expect(list.body.data).toEqual([])
  })
})