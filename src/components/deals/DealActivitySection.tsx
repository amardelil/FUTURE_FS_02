import { useCallback, useEffect, useState } from 'react'
import { HistoryTimeline } from '@/components/history/HistoryTimeline'
import { LogActivityForm } from '@/components/history/LogActivityForm'
import { TasksSection } from '@/components/tasks/TasksSection'
import { useLanguage } from '@/context/LanguageContext'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { TimelineEntry } from '@/types/api'

interface Props {
  dealId: string
  dealTitle: string
}

export function DealActivitySection({ dealId, dealTitle }: Props) {
  const { t } = useLanguage()
  const [entries, setEntries] = useState<TimelineEntry[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await api.get<{ data: TimelineEntry[] }>(`/deals/${dealId}/timeline`)
      setEntries(res.data)
      setError(null)
    } catch (e) {
      setError(errorMessage(e))
    }
  }, [dealId])

  useEffect(() => { void load() }, [load])

  return (
    <section className="border-t border-slate-100 py-4">
      <h3 className="mb-2 text-sm font-semibold text-slate-900">{t.activity.logTitle}</h3>
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
      <LogActivityForm dealId={dealId} onLogged={() => void load()} />
      <HistoryTimeline entries={entries} emptyText={t.customers.noTimeline} onDeleted={() => void load()} />
      <div className="mt-4">
        <h3 className="mb-2 text-sm font-semibold text-slate-900">{t.tasks.section}</h3>
        <TasksSection dealId={dealId} linkLabel={dealTitle} onChanged={() => void load()} />
      </div>
    </section>
  )
}
