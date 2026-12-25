export interface StageConfig {
  key: string
  name: string
  probability: number
}

export const DEFAULT_STAGES: readonly StageConfig[] = [
  { key: 'stg_discovery', name: 'Discovery', probability: 20 },
  { key: 'stg_proposal', name: 'Proposal', probability: 50 },
  { key: 'stg_negotiation', name: 'Negotiation', probability: 75 },
]

export const defaultStages = (): StageConfig[] => DEFAULT_STAGES.map((s) => ({ ...s }))
