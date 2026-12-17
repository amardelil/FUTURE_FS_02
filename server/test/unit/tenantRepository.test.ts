import { Types } from 'mongoose'
import { describe, expect, it } from 'vitest'
import { Lead } from '../../src/models/Lead.js'
import { TenantRepository } from '../../src/repositories/tenantRepository.js'

const owner = new Types.ObjectId()
const orgA = new Types.ObjectId()
const orgB = new Types.ObjectId()
const lead = (name: string) => ({ owner, name, email: `${name}@example.com`, company: 'Co' })

async function setup() {
  const a = new TenantRepository(Lead, orgA)
  const b = new TenantRepository(Lead, orgB)
  await a.create(lead('anna'))
  await b.create(lead('ben'))
  return { a, b }
}

describe('TenantRepository', () => {
  it('returns only its own organization rows', async () => {
    const { a, b } = await setup()
    expect((await a.find()).map((l) => l.name)).toEqual(['anna'])
    expect((await b.find()).map((l) => l.name)).toEqual(['ben'])
  })

  it('ignores an organizationId smuggled into a filter', async () => {
    const { a } = await setup()
    const rows = await a.find({ organizationId: orgB })
    expect(rows.map((l) => l.name)).toEqual(['anna'])
  })

  it('forces its own organizationId on create', async () => {
    const { a, b } = await setup()
    await a.create({ ...lead('eve'), organizationId: orgB } as never)
    expect(await a.count()).toBe(2)
    expect(await b.count()).toBe(1)
  })

  it('cannot reach another organization by id', async () => {
    const { a, b } = await setup()
    const other = await b.findOne()
    expect(await a.findById(String(other?._id))).toBeNull()
    expect(await a.deleteById(String(other?._id))).toBeNull()
  })

  it('deletes only its own rows', async () => {
    const { a, b } = await setup()
    await a.deleteMany({})
    expect(await a.count()).toBe(0)
    expect(await b.count()).toBe(1)
  })

  it('scopes aggregations', async () => {
    const { a } = await setup()
    const rows = await a.aggregate<{ n: number }>([{ $group: { _id: null, n: { $sum: 1 } } }])
    expect(rows[0]?.n).toBe(1)
  })
})