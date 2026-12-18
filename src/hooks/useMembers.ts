import { useEffect, useState } from 'react'
import { usePermission } from '@/hooks/usePermission'
import { api } from '@/lib/api'
import type { TeamMember } from '@/types/api'

export function useMembers() {
  const { can } = usePermission()
  const allowed = can('team:view')
  const [all, setAll] = useState<TeamMember[]>([])

  useEffect(() => {
    if (!allowed) return
    let cancelled = false
    api.get<{ data: TeamMember[] }>('/team/members?limit=100')
      .then((r) => { if (!cancelled) setAll(r.data) })
      .catch(() => undefined)
    return () => { cancelled = true }
  }, [allowed])

  return {
    members: all.filter((m) => m.isActive !== false),
    nameOf: (id?: string) => all.find((m) => m.id === id)?.name,
  }
}