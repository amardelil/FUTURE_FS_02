import type { DragEvent } from 'react'
import { CalendarClock } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { formatDate } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import type { Deal, PipelineStage } from '@/types/api'

interface Props {
  deal: Deal
  stages: PipelineStage[]
  canEdit: boolean
  dragging: boolean
  onOpen: () => void
  onMove: (stageKey: string) => void
  onDragStart: (e: DragEvent<HTMLElement>) => void
  onDragEnd: () => void
}

export function DealCard({ deal, stages, canEdit, dragging, onOpen, onMove, onDragStart, onDragEnd }: Props) {
  const { t, language } = useLanguage()
  const overdue = deal.expectedCloseDate !== null && Date.parse(deal.expectedCloseDate) < Date.now()
  return (
    <article
      data-deal-id={deal.id}
      draggable={canEdit}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`rounded-md border border-slate-200 bg-white p-3 shadow-sm ${canEdit ? 'cursor-grab active:cursor-grabbing' : ''} ${dragging ? 'opacity-40' : ''}`}
    >
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="block truncate text-sm font-medium text-slate-900 hover:text-indigo-700">{deal.title}</span>
        <span className="block truncate text-xs text-slate-500">{deal.customerName}</span>
      </button>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-slate-900">{formatMoney(deal.value, deal.currency, language)}</span>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{deal.probability}%</span>
      </div>
      {deal.expectedCloseDate && (
        <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${overdue ? 'font-medium text-rose-700' : 'text-slate-500'}`}>
          <CalendarClock className="size-3.5" aria-hidden="true" />{formatDate(deal.expectedCloseDate)}
        </p>
      )}
      {canEdit && (
        <select
          aria-label={`${t.deals.moveTo} ${deal.title}`}
          className="mt-2 h-8 w-full rounded-md border border-slate-200 bg-white px-2 text-xs text-slate-600"
          value=""
          onChange={(e) => { if (e.target.value) onMove(e.target.value) }}
        >
          <option value="">{t.deals.moveTo}</option>
          {stages.filter((s) => s.key !== deal.stageKey).map((s) => <option key={s.key} value={s.key}>{s.name}</option>)}
        </select>
      )}
    </article>
  )
}
