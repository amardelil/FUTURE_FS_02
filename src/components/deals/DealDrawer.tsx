import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { DealActivitySection } from '@/components/deals/DealActivitySection'
import { Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Overlay } from '@/components/ui/Overlay'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import type { Deal, PipelineStage } from '@/types/api'

interface Props {
  dealId: string | null
  reloadKey: number
  stages: PipelineStage[]
  onClose: () => void
  onEdit: (deal: Deal) => void
  onDelete: (deal: Deal) => void
  onChanged: () => void
}

const Row = ({ term, children }: { term: string; children: ReactNode }) => (
  <div className="flex justify-between gap-4 border-b border-slate-100 py-2 text-sm last:border-0">
    <dt className="text-slate-500">{term}</dt>
    <dd className="text-right font-medium text-slate-900">{children}</dd>
  </div>
)

export function DealDrawer({ dealId, reloadKey, stages, onClose, onEdit, onDelete, onChanged }: Props) {
  const { t, language } = useLanguage()
  const d = t.deals
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members } = useMembers()
  const [deal, setDeal] = useState<Deal | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [closing, setClosing] = useState<'won' | 'lost' | null>(null)
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!dealId) return
    try {
      setDeal((await api.get<{ deal: Deal }>(`/deals/${dealId}`)).deal)
      setError(null)
    } catch (e) {
      setError(errorMessage(e))
    }
  }, [dealId])

  useEffect(() => {
    setDeal(null)
    setClosing(null)
    setReason('')
    setReasonError(null)
    void load()
  }, [load, reloadKey])

  const act = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true)
    try {
      await fn()
      showToast(success)
      setClosing(null)
      setReason('')
      await load()
      onChanged()
    } catch (e) {
      if (e instanceof ApiError && e.details?.reason) setReasonError(e.details.reason[0] ?? e.message)
      else showToast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  const stageName = (key: string) => stages.find((s) => s.key === key)?.name ?? ''
  const canEdit = can('deal:edit')

  return (
    <Overlay
      open={dealId !== null}
      onClose={onClose}
      title={deal?.title ?? d.title}
      variant="drawer"
      footer={deal && (
        <>
          {can('deal:delete') && <Button variant="ghost" className="mr-auto text-rose-700 hover:bg-rose-50" onClick={() => onDelete(deal)}><Trash2 className="size-4" />{d.delete}</Button>}
          {canEdit && <Button variant="primary" onClick={() => onEdit(deal)}><Pencil className="size-4" />{d.edit}</Button>}
        </>
      )}
    >
      {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {!deal && !error && <p role="status" className="text-sm text-slate-500">{d.loading}</p>}
      {deal && (
        <div className="space-y-5">
          <dl>
            <Row term={d.fields.customer}>{deal.customerName}</Row>
            <Row term={d.fields.value}>{formatMoney(deal.value, deal.currency, language)}</Row>
            <Row term={d.fields.stage}>{deal.status === 'open' ? stageName(deal.stageKey) : d.status[deal.status]}</Row>
            <Row term={d.fields.chance}>{deal.probability}%</Row>
            <Row term={d.fields.closeDate}>{deal.expectedCloseDate ? formatDate(deal.expectedCloseDate) : '-'}</Row>
            {deal.closedAt && <Row term={d.closedOn}>{formatDate(deal.closedAt)}</Row>}
          </dl>

          {deal.closeReason && <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-700">{deal.closeReason}</p>}
          {deal.notes && <p className="whitespace-pre-wrap text-sm text-slate-600">{deal.notes}</p>}

          {can('deal:assign') && (
            <div>
              <label htmlFor="deal-assign" className="mb-1 block text-sm font-medium text-slate-700">{d.assignedTo}</label>
              <select id="deal-assign" className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm" value={deal.ownerId} onChange={(e) => void act(() => api.patch(`/deals/${deal.id}/assign`, { ownerId: e.target.value }), d.toast.saved)}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
          )}

          {canEdit && deal.status === 'open' && closing === null && (
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1" onClick={() => setClosing('won')}>{d.markWon}</Button>
              <Button className="flex-1 text-rose-700" onClick={() => setClosing('lost')}>{d.markLost}</Button>
            </div>
          )}

          {canEdit && deal.status === 'open' && closing !== null && (
            <form
              noValidate
              className="space-y-2 rounded-md border border-slate-200 p-3"
              onSubmit={(e) => { e.preventDefault(); setReasonError(null); void act(() => api.post(`/deals/${deal.id}/close`, { outcome: closing, reason }), closing === 'won' ? d.toast.won : d.toast.lost) }}
            >
              <label htmlFor="close-reason" className="block text-sm font-medium text-slate-700">{closing === 'lost' ? d.whyLost : d.whyWon}</label>
              <input id="close-reason" list="close-reasons" maxLength={200} className="h-9 w-full rounded-md border border-slate-300 px-3 text-sm" value={reason} onChange={(e) => setReason(e.target.value)} aria-invalid={reasonError ? true : undefined} />
              {closing === 'lost' && <datalist id="close-reasons">{d.reasonSuggestions.map((s) => <option key={s} value={s} />)}</datalist>}
              {reasonError && <p role="alert" className="text-xs text-rose-600">{reasonError}</p>}
              <div className="flex justify-end gap-2">
                <Button className="h-8" onClick={() => { setClosing(null); setReasonError(null) }}>{d.cancel}</Button>
                <Button className="h-8" variant="primary" type="submit" disabled={busy}>{d.confirm}</Button>
              </div>
            </form>
          )}

          {canEdit && deal.status !== 'open' && (
            <Button onClick={() => void act(() => api.post(`/deals/${deal.id}/reopen`), d.toast.reopened)} disabled={busy}><RotateCcw className="size-4" />{d.reopen}</Button>
          )}
        </div>
      )}
    
        {deal && <DealActivitySection dealId={deal.id} dealTitle={deal.title} />}
      </Overlay>
  )
}
