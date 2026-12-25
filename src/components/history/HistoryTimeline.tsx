import { CheckCircle2, CircleDot, Mail, Phone, StickyNote, Trash2, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { usePermission } from '@/hooks/usePermission'
import { api } from '@/lib/api'
import type { Copy } from '@/lib/copy'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { TimelineEntry } from '@/types/api'

const MANUAL = ['call', 'meeting', 'email', 'note'] as const
type Manual = (typeof MANUAL)[number]
const ICONS = { call: Phone, meeting: Users, email: Mail, note: StickyNote } as const

const str = (meta: TimelineEntry['meta'], key: string): string => {
  const v = meta?.[key]
  return typeof v === 'string' ? v : ''
}

function describe(entry: TimelineEntry, t: Copy): string {
  const e = t.activity.events
  const m = entry.meta
  switch (entry.type) {
    case 'deal_created': return e.deal_created(str(m, 'title'))
    case 'deal_stage_changed': return e.deal_stage_changed(str(m, 'title'), str(m, 'from'), str(m, 'to'))
    case 'deal_won': return e.deal_won(str(m, 'title'))
    case 'deal_lost': return e.deal_lost(str(m, 'title'), str(m, 'reason'))
    case 'deal_reopened': return e.deal_reopened(str(m, 'title'))
    case 'task_completed': return e.task_completed(str(m, 'title'))
    default: return entry.description
  }
}

interface Props {
  entries: TimelineEntry[]
  emptyText: string
  onDeleted: () => void
}

export function HistoryTimeline({ entries, emptyText, onDeleted }: Props) {
  const { t } = useLanguage()
  const { user } = useAuth()
  const { can } = usePermission()
  const { showToast } = useUi()

  if (entries.length === 0) return <p className="text-sm text-slate-500">{emptyText}</p>

  const isManual = (type: string): type is Manual => (MANUAL as readonly string[]).includes(type)
  const canDelete = (e: TimelineEntry) => isManual(e.type) && (e.ownerId === user?.id || can('activity:delete'))

  const remove = async (id: string) => {
    try {
      await api.delete(`/activities/${id}`)
      showToast(t.activity.toast.deleted)
      onDeleted()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  return (
    <ol className="space-y-3">
      {entries.map((e) => {
        const Icon = isManual(e.type) ? ICONS[e.type] : e.type === 'deal_won' || e.type === 'task_completed' ? CheckCircle2 : CircleDot
        return (
          <li key={e.id} className="flex gap-3">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><Icon className="size-3.5" aria-hidden="true" /></span>
            <div className="min-w-0 flex-1">
              <p className="whitespace-pre-wrap break-words text-sm text-slate-800">
                {isManual(e.type) && <span className="mr-1.5 rounded bg-indigo-50 px-1.5 py-0.5 text-xs font-medium text-indigo-700">{t.activity.types[e.type]}</span>}
                {describe(e, t)}
              </p>
              <p className="text-xs text-slate-500">{formatDateTime(e.createdAt)}</p>
            </div>
            {canDelete(e) && (
              <button type="button" aria-label={t.activity.deleteEntry} onClick={() => void remove(e.id)} className="self-start rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-700"><Trash2 className="size-4" /></button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
