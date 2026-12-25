import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Overlay } from '@/components/ui/Overlay'
import { useLanguage } from '@/context/LanguageContext'
import { useStages } from '@/hooks/useStages'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { Customer, Currency, Deal, DealInput } from '@/types/api'

interface Props {
  open: boolean
  deal: Deal | null
  presetCustomer?: { id: string; name: string }
  onClose: () => void
  onSaved: () => void
}

const field = 'h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'
const label = 'mb-1 block text-sm font-medium text-slate-700'

function CustomerPicker({ picked, onPick }: { picked: { id: string; name: string } | null; onPick: (c: { id: string; name: string } | null) => void }) {
  const { t } = useLanguage()
  const [q, setQ] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (picked || q.trim().length === 0) { setResults([]); setSearched(false); return }
    let cancelled = false
    const timer = window.setTimeout(() => {
      api.get<{ data: Customer[] }>(`/customers?q=${encodeURIComponent(q.trim())}&limit=8&sort=name&order=asc`)
        .then((r) => { if (!cancelled) { setResults(r.data); setSearched(true) } })
        .catch(() => undefined)
    }, 250)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [q, picked])

  if (picked) {
    return (
      <div className="flex items-center gap-2">
        <span className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">{picked.name}</span>
        <Button className="h-9" onClick={() => onPick(null)}>{t.deals.changeCustomer}</Button>
      </div>
    )
  }
  return (
    <div>
      <input id="deal-customer" className={field} placeholder={t.deals.searchCustomer} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
      {searched && results.length === 0 && <p className="mt-1 text-xs text-slate-500">{t.deals.noCustomerFound}</p>}
      {results.length > 0 && (
        <ul className="mt-1 max-h-44 overflow-auto rounded-md border border-slate-200 bg-white shadow-sm">
          {results.map((c) => (
            <li key={c.id}>
              <button type="button" className="flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-slate-50" onClick={() => { onPick({ id: c.id, name: c.name }); setQ('') }}>
                <span className="font-medium text-slate-900">{c.name}</span>
                {c.company && <span className="text-xs text-slate-500">{c.company}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function DealFormModal({ open, deal, presetCustomer, onClose, onSaved }: Props) {
  const { t } = useLanguage()
  const d = t.deals
  const { stages } = useStages(open)
  const [customer, setCustomer] = useState<{ id: string; name: string } | null>(null)
  const [title, setTitle] = useState('')
  const [value, setValue] = useState('')
  const [currency, setCurrency] = useState<Currency>('ETB')
  const [stageKey, setStageKey] = useState('')
  const [closeDate, setCloseDate] = useState('')
  const [chance, setChance] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setCustomer(deal ? { id: deal.customerId, name: deal.customerName } : (presetCustomer ?? null))
    setTitle(deal?.title ?? '')
    setValue(deal ? String(deal.value) : '')
    setCurrency(deal?.currency ?? 'ETB')
    setStageKey(deal?.stageKey ?? '')
    setCloseDate(deal?.expectedCloseDate?.slice(0, 10) ?? '')
    setChance(deal ? String(deal.probability) : '')
    setNotes(deal?.notes ?? '')
    setError(null)
  }, [open, deal, presetCustomer])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!customer) { setError(d.searchCustomer); return }
    const amount = Number(value)
    if (value.trim() === '' || Number.isNaN(amount)) { setError(`${d.fields.value}?`); return }
    const input: DealInput = {
      customerId: customer.id,
      title: title.trim(),
      value: amount,
      currency,
      stageKey: stageKey || undefined,
      expectedCloseDate: closeDate || null,
      probability: chance.trim() === '' ? undefined : Number(chance),
      notes,
    }
    setBusy(true)
    setError(null)
    try {
      if (deal) await api.put(`/deals/${deal.id}`, input)
      else await api.post('/deals', input)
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
      title={deal ? d.editTitle : d.add}
      variant="modal"
      footer={
        <>
          <Button onClick={onClose}>{d.cancel}</Button>
          <Button variant="primary" type="submit" form="deal-form" disabled={busy}>{busy ? d.saving : d.save}</Button>
        </>
      }
    >
      <form id="deal-form" onSubmit={submit} noValidate className="space-y-4">
        {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <div>
          <label htmlFor="deal-customer" className={label}>{d.fields.customer}</label>
          {deal || presetCustomer
            ? <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">{customer?.name}</p>
            : <CustomerPicker picked={customer} onPick={setCustomer} />}
        </div>
        <div><label htmlFor="deal-title" className={label}>{d.fields.title}</label><input id="deal-title" className={field} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="deal-value" className={label}>{d.fields.value}</label><input id="deal-value" type="number" inputMode="decimal" min="0" step="0.01" className={field} value={value} onChange={(e) => setValue(e.target.value)} /></div>
          <div>
            <label htmlFor="deal-currency" className={label}>{d.fields.currency}</label>
            <select id="deal-currency" className={field} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
              {(['ETB', 'USD', 'EUR'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {!deal && (
            <div>
              <label htmlFor="deal-stage" className={label}>{d.fields.stage}</label>
              <select id="deal-stage" className={field} value={stageKey} onChange={(e) => setStageKey(e.target.value)}>
                {stages.map((s, i) => <option key={s.key} value={i === 0 ? '' : s.key}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div><label htmlFor="deal-date" className={label}>{d.fields.closeDate}</label><input id="deal-date" type="date" className={field} value={closeDate} onChange={(e) => setCloseDate(e.target.value)} /></div>
          <div><label htmlFor="deal-chance" className={label}>{d.fields.chance}</label><input id="deal-chance" type="number" min="0" max="100" step="1" className={field} value={chance} onChange={(e) => setChance(e.target.value)} /></div>
        </div>
        <div><label htmlFor="deal-notes" className={label}>{d.fields.notes}</label><textarea id="deal-notes" rows={3} maxLength={1000} className={`${field} h-auto py-2`} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
      </form>
    </Overlay>
  )
}
