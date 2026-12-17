import { useEffect, useState, type FormEvent } from 'react'
import { BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { LanguageToggle } from '@/components/ui/LanguageToggle'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { ApiError, api } from '@/lib/api'
import type { OrgRole } from '@/lib/permissions'

interface Preview {
  email: string
  role: OrgRole
  organizationName: string
}

const field = 'h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'

export function AcceptInvitePage({ token }: { token: string }) {
  const { acceptInvite } = useAuth()
  const { t } = useLanguage()
  const [preview, setPreview] = useState<Preview | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'invalid'>('loading')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancelled = false
    api.get<Preview>(`/invites/${token}`)
      .then((p) => { if (!cancelled) { setPreview(p); setState('ready') } })
      .catch(() => { if (!cancelled) setState('invalid') })
    return () => { cancelled = true }
  }, [token])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await acceptInvite(token, name, password)
      window.location.hash = '#/overview'
    } catch (err) {
      if (err instanceof ApiError) setError(Object.values(err.details ?? {})[0]?.[0] ?? err.message)
      else setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-indigo-50/60 to-slate-50 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-4 flex justify-end"><LanguageToggle /></div>
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white" aria-hidden="true"><BarChart3 className="size-4" /></span>
          <span className="text-xl font-semibold tracking-tight">{t.brand.name}</span>
        </div>

        {state === 'loading' && <p role="status" className="text-center text-sm text-slate-500">{t.team.loading}</p>}
        {state === 'invalid' && <p role="alert" className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-700 shadow-sm">{t.team.invalidInvite}</p>}

        {state === 'ready' && preview && (
          <form onSubmit={submit} noValidate className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h1 className="text-base font-semibold text-slate-900">{t.team.acceptTitle}</h1>
            <p className="text-sm text-slate-600">{t.team.acceptBody(preview.organizationName, t.team.roles[preview.role])}</p>
            {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
            <div>
              <label htmlFor="inv-email" className="mb-1 block text-sm font-medium text-slate-700">{t.team.emailLabel}</label>
              <input id="inv-email" className={`${field} bg-slate-50 text-slate-600`} value={preview.email} disabled readOnly />
            </div>
            <div>
              <label htmlFor="inv-name" className="mb-1 block text-sm font-medium text-slate-700">{t.team.nameLabel}</label>
              <input id="inv-name" autoComplete="name" className={field} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="inv-password" className="mb-1 block text-sm font-medium text-slate-700">{t.team.passwordLabel}</label>
              <input id="inv-password" type="password" autoComplete="new-password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" variant="primary" className="h-10 w-full" disabled={busy}>{t.team.acceptButton}</Button>
          </form>
        )}
      </div>
    </div>
  )
}