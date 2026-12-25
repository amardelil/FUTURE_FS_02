import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { ActivityKind } from '@/types/api'

interface Props {
  customerId?: string
  dealId?: string
  onLogged: () => void
}

const field = 'w-full rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'

export function LogActivityForm({ customerId, dealId, onLogged }: Props) {
  const { t } = useLanguage()
  const { showToast } = useUi()
  const [type, setType] = useState<ActivityKind>('note')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await api.post('/activities', { type, description: text, ...(dealId ? { dealId } : { customerId }) })
      setText('')
      showToast(t.activity.toast.logged)
      onLogged()
    } catch (err) {
      setError(err instanceof ApiError ? (Object.values(err.details ?? {})[0]?.[0] ?? err.message) : errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mb-4 space-y-2 rounded-md border border-slate-200 bg-slate-50 p-3">
      {error && <p role="alert" className="text-xs text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <select aria-label={t.activity.typeLabel} className={`${field} h-9 w-32 shrink-0`} value={type} onChange={(e) => setType(e.target.value as ActivityKind)}>
          {(['note', 'call', 'meeting', 'email'] as const).map((k) => <option key={k} value={k}>{t.activity.types[k]}</option>)}
        </select>
        <input maxLength={1000} placeholder={t.activity.textLabel} className={`${field} h-9`} value={text} onChange={(e) => setText(e.target.value)} />
      </div>
      <div className="flex justify-end">
        <Button className="h-8" variant="primary" type="submit" disabled={busy || text.trim() === ''}>{busy ? t.activity.logging : t.activity.logButton}</Button>
      </div>
    </form>
  )
}
