import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { PipelineStage } from '@/types/api'

export function useStages(enabled = true) {
  const [stages, setStages] = useState<PipelineStage[]>([])

  const reload = useCallback(async () => {
    try {
      setStages((await api.get<{ stages: PipelineStage[] }>('/pipeline/stages')).stages)
    } catch { /* keep the last list */ }
  }, [])

  useEffect(() => { if (enabled) void reload() }, [enabled, reload])
  return { stages, reload }
}
