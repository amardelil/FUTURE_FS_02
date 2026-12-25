import { useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Overlay } from '@/components/ui/Overlay'
import { useLanguage } from '@/context/LanguageContext'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { PipelineStage } from '@/types/api'

interface Row { key?: string; name: string; probability: string }
interface Props { open: boolean; stages: PipelineStage[]; onClose: () => void; onSaved: () => void }

const field = 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'

export function StagesDialog({ open, stages, onClose, onSaved }: Props) {
  const { t } = useLanguage()
  const d = t.deals
  const [rows, setRows] = useState<Row[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) { setRows(stages.map((s) => ({ key: s.key, name: s.name, probability: String(s.probability) }))); setError(null) }
  }, [open, stages])

  const update = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, idx) => (idx === i ? { ...x, ...patch } : x)))
  const swap = (i: number, j: number) => setRows((r) => { const next = [...r]; const a = next[i]; const b = next[j]; if (a && b) { next[i] = b; next[j] = a } return next })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.put('/pipeline/stages', { stages: rows.map((r) => ({ key: r.key, name: r.name.trim(), probability: Number(r.probability) })) })
      onSaved()
    } catch (err) {
      setError(err instanceof ApiError ? (Object.values(err.details ?? {})[0]?.[0] ?? err.message) : errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={d.stagesTitle}
      description={d.stagesHelp}
      variant="modal"
      footer={<><Button onClick={onClose}>{d.cancel}</Button><Button variant="primary" type="submit" form="stages-form" disabled={busy}>{busy ? d.saving : d.saveStages}</Button></>}
    >
      <form id="stages-form" onSubmit={submit} noValidate className="space-y-3">
        {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        {rows.map((r, i) => (
          <div key={r.key ?? `new-${i}`} className="flex flex-wrap items-end gap-2">
            <div className="min-w-[8rem] flex-1">
              <label htmlFor={`st-name-${i}`} className="mb-1 block text-xs font-medium text-slate-600">{d.stageName}</label>
              <input id={`st-name-${i}`} maxLength={40} className={`${field} w-full`} value={r.name} onChange={(e) => update(i, { name: e.target.value })} />
            </div>
            <div className="w-28">
              <label htmlFor={`st-chance-${i}`} className="mb-1 block text-xs font-medium text-slate-600">{d.stageChance}</label>
              <input id={`st-chance-${i}`} type="number" min="0" max="100" className={`${field} w-full`} value={r.probability} onChange={(e) => update(i, { probability: e.target.value })} />
            </div>
            <button type="button" aria-label={d.moveUp} disabled={i === 0} onClick={() => swap(i, i - 1)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ArrowUp className="size-4" /></button>
            <button type="button" aria-label={d.moveDown} disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30"><ArrowDown className="size-4" /></button>
            <button type="button" aria-label={d.removeStage} disabled={rows.length === 1} onClick={() => setRows((x) => x.filter((_, idx) => idx !== i))} className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-700 disabled:opacity-30"><Trash2 className="size-4" /></button>
          </div>
        ))}
        {rows.length < 10 && <Button onClick={() => setRows((x) => [...x, { name: '', probability: '50' }])}><Plus className="size-4" aria-hidden="true" />{d.addStage}</Button>}
      </form>
    </Overlay>
  )
}
