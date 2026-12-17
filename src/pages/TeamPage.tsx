import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Copy as CopyIcon, RefreshCw, UserPlus, X } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { usePermission } from '@/hooks/usePermission'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { ASSIGNABLE_ROLES, canAssign, type OrgRole } from '@/lib/permissions'
import type { TeamInvite, TeamMember } from '@/types/api'

interface InviteResult { inviteUrl: string; emailSent: boolean }

const field = 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'

export function TeamPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const { showToast } = useUi()
  const { can, role } = usePermission()
  const [members, setMembers] = useState<TeamMember[]>([])
  const [invites, setInvites] = useState<TeamInvite[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<OrgRole>('rep')
  const [formError, setFormError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [link, setLink] = useState<InviteResult | null>(null)
  const [toDeactivate, setToDeactivate] = useState<TeamMember | null>(null)

  const canInvite = can('team:invite')
  const canManage = can('team:manage')
  const roles = role ? ASSIGNABLE_ROLES[role] : []

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [m, i] = await Promise.all([
        api.get<{ data: TeamMember[] }>('/team/members?limit=100'),
        canInvite ? api.get<{ data: TeamInvite[] }>('/team/invites') : Promise.resolve({ data: [] as TeamInvite[] }),
      ])
      setMembers(m.data)
      setInvites(i.data)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [canInvite])

  useEffect(() => { void load() }, [load])

  const act = async (fn: () => Promise<void>, success: string) => {
    try {
      await fn()
      showToast(success)
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setFormError(null)
    try {
      const res = await api.post<InviteResult>('/team/invites', { email, role: inviteRole })
      setLink(res)
      setEmail('')
      await load()
    } catch (err) {
      setFormError(err instanceof ApiError ? (Object.values(err.details ?? {})[0]?.[0] ?? err.message) : errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const resend = async (id: string) => {
    try {
      setLink(await api.post<InviteResult>(`/team/invites/${id}/resend`))
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link.inviteUrl)
      showToast(t.team.toast.linkCopied)
    } catch { /* the field is selectable, so people can copy by hand */ }
  }

  const editable = (m: TeamMember) => canManage && m.id !== user?.id && role !== undefined && canAssign(role, m.orgRole)

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600">{t.team.subtitle}</p>

      {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {canInvite && (
        <section aria-label={t.team.inviteTitle} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">{t.team.inviteTitle}</h2>
          <form onSubmit={submit} noValidate className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="team-email" className="mb-1 block text-xs font-medium text-slate-700">{t.team.emailLabel}</label>
              <input id="team-email" type="email" autoComplete="off" className={`${field} w-full`} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label htmlFor="team-role" className="mb-1 block text-xs font-medium text-slate-700">{t.team.roleLabel}</label>
              <select id="team-role" className={`${field} w-full`} value={inviteRole} onChange={(e) => setInviteRole(e.target.value as OrgRole)}>
                {roles.map((r) => <option key={r} value={r}>{t.team.roles[r]}</option>)}
              </select>
            </div>
            <Button type="submit" variant="primary" disabled={busy}><UserPlus className="size-4" aria-hidden="true" />{t.team.sendInvite}</Button>
          </form>
          {formError && <p role="alert" className="mt-2 text-sm text-rose-700">{formError}</p>}

          {link && (
            <div className="mt-4 rounded-md bg-indigo-50 p-3">
              <p className="text-sm text-indigo-900">{t.team.linkReady}</p>
              <div className="mt-2 flex gap-2">
                <input readOnly aria-label={t.team.copyLink} value={link.inviteUrl} onFocus={(e) => e.currentTarget.select()} className={`${field} min-w-0 flex-1 text-slate-700`} />
                <Button onClick={() => void copy()}><CopyIcon className="size-4" aria-hidden="true" />{t.team.copyLink}</Button>
              </div>
              <p className="mt-2 text-xs text-indigo-800">{link.emailSent ? t.team.emailSentNote : t.team.emailNotSentNote}</p>
            </div>
          )}
        </section>
      )}

      <section aria-label={t.team.members} className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-200 p-4 text-sm font-semibold text-slate-900">{t.team.members}</h2>
        {loading && members.length === 0 ? (
          <p role="status" className="px-4 py-10 text-center text-sm text-slate-500">{t.team.loading}</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {members.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <Avatar name={m.name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{m.name}{m.id === user?.id && <span className="ml-2 text-xs font-normal text-slate-500">({t.team.you})</span>}</p>
                  <p className="truncate text-xs text-slate-500">{m.email}</p>
                </div>
                {editable(m) ? (
                  <select
                    aria-label={`${t.team.roleLabel}: ${m.name}`}
                    className={field}
                    value={m.orgRole}
                    onChange={(e) => void act(() => api.patch(`/team/members/${m.id}`, { orgRole: e.target.value }).then(() => undefined), t.team.toast.roleChanged)}
                  >
                    {roles.map((r) => <option key={r} value={r}>{t.team.roles[r]}</option>)}
                  </select>
                ) : (
                  <span className="text-sm text-slate-600">{t.team.roles[m.orgRole]}</span>
                )}
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${m.isActive === false ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {m.isActive === false ? t.team.inactive : t.team.active}
                </span>
                {editable(m) && (
                  m.isActive === false
                    ? <Button className="h-8" onClick={() => void act(() => api.patch(`/team/members/${m.id}`, { isActive: true }).then(() => undefined), t.team.toast.reactivated)}>{t.team.reactivate}</Button>
                    : <Button className="h-8 text-rose-700" onClick={() => setToDeactivate(m)}>{t.team.deactivate}</Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {canInvite && (
        <section aria-label={t.team.pending} className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-200 p-4 text-sm font-semibold text-slate-900">{t.team.pending}</h2>
          {invites.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">{t.team.noPending}</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {invites.map((i) => {
                const expired = Date.parse(i.expiresAt) < Date.now()
                return (
                  <li key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-900">{i.email}</p>
                      <p className={`text-xs ${expired ? 'text-rose-700' : 'text-slate-500'}`}>
                        {t.team.roles[i.role]} Â· {expired ? t.team.expired : `${t.team.expires} ${formatDate(i.expiresAt)}`}
                      </p>
                    </div>
                    {canAssign(role, i.role) && (
                      <>
                        <Button className="h-8" onClick={() => void resend(i.id)}><RefreshCw className="size-3.5" aria-hidden="true" />{t.team.resend}</Button>
                        <Button className="h-8 text-rose-700" onClick={() => void act(() => api.delete(`/team/invites/${i.id}`), t.team.toast.cancelled)}><X className="size-3.5" aria-hidden="true" />{t.team.cancelInvite}</Button>
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      <ConfirmationDialog
        open={toDeactivate !== null}
        title={t.team.deactivateTitle}
        message={t.team.deactivateBody(toDeactivate?.name ?? '')}
        confirmLabel={t.team.deactivate}
        onConfirm={() => {
          const target = toDeactivate
          setToDeactivate(null)
          if (target) void act(() => api.patch(`/team/members/${target.id}`, { isActive: false }).then(() => undefined), t.team.toast.deactivated)
        }}
        onCancel={() => setToDeactivate(null)}
      />
    </div>
  )
}