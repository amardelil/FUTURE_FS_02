import { randomBytes } from 'node:crypto'
import type { Tenant } from '../middleware/tenant.js'
import { Organization } from '../models/Organization.js'
import { defaultStages, type StageConfig } from '../pipelineDefaults.js'
import { repositoriesFor } from '../repositories/index.js'
import type { StagesBody } from '../schemas/deal.schema.js'
import { AppError } from '../utils/AppError.js'

const newKey = () => `stg_${randomBytes(4).toString('hex')}`

export async function getStages(organizationId: string): Promise<StageConfig[]> {
  const org = await Organization.findById(organizationId).select('pipelineStages')
  const stages = (org?.pipelineStages ?? []).map((s) => ({ key: s.key, name: s.name, probability: s.probability }))
  return stages.length > 0 ? stages : defaultStages()
}

/** Declarative: the request is the full, ordered list. Missing keys are removals. */
export async function replaceStages(tenant: Tenant, input: StagesBody): Promise<StageConfig[]> {
  const current = await getStages(tenant.organizationId)
  const kept = new Set(input.stages.map((s) => s.key).filter(Boolean))

  for (const s of input.stages) {
    if (s.key && !current.some((c) => c.key === s.key)) throw new AppError(400, 'One of those stages does not exist.')
  }

  const { deals } = repositoriesFor(tenant.organizationId)
  for (const gone of current.filter((c) => !kept.has(c.key))) {
    const open = await deals.count({ stageKey: gone.key, status: 'open', deletedAt: null })
    if (open > 0) throw new AppError(409, `Move or close the ${open} open deal(s) in "${gone.name}" before removing it.`)
  }

  const next = input.stages.map((s) => ({ key: s.key ?? newKey(), name: s.name, probability: s.probability }))
  await Organization.updateOne({ _id: tenant.organizationId }, { pipelineStages: next })
  return next
}
