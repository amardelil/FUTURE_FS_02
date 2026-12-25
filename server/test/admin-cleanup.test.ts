import { describe, expect, it } from 'vitest'
import { Customer } from '../src/models/Customer.js'
import { Deal } from '../src/models/Deal.js'
import { User } from '../src/models/User.js'
import { api, bearer, registerAndLogin } from './helpers.js'

describe('platform admin removing an owner', () => {
  it('removes the organization customers and deals too', async () => {
    const admin = await registerAndLogin({ name: 'Platform Admin' })
    await User.updateOne({ _id: admin.user.id }, { role: 'admin' })

    const owner = await registerAndLogin({ name: 'Victim' })
    const customer = (await api().post('/api/customers').set(bearer(owner.token)).send({ name: 'Almaz' }).expect(201)).body.customer
    await api().post('/api/deals').set(bearer(owner.token)).send({ customerId: customer.id, title: 'Order', value: 10 }).expect(201)

    await api().delete(`/api/admin/users/${owner.user.id}`).set(bearer(admin.token)).expect(204)
    expect(await Customer.countDocuments({ organizationId: owner.organization.id })).toBe(0)
    expect(await Deal.countDocuments({ organizationId: owner.organization.id })).toBe(0)
  })
})
