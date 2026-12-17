import { useCallback, useEffect, useState } from 'react'
import { SearchX, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import type { AdminStats, AdminUser } from '@/types/api'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog'
import { MetricCard } from '@/components/ui/MetricCard'
import { Pagination } from '@/components/ui/Pagination'
import { SearchBar } from '@/components/ui/SearchBar'

const PAGE_SIZE = 20

interface UsersResponse { data: AdminUser[]; meta: { total: number; totalPages: number } }

export function AdminPage() {
  const { user } = useAuth()
  const { showToast } = useUi()
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toRemove, setToRemove] = useState<AdminUser | null>(null)
  const [busy, setBusy] = useState(false)
  const isAdmin = user?.role === 'admin'

  useEffect(() => {
    const t = window.setTimeout(() => { setSearch(query); setPage(1) }, 300)
    return () => window.clearTimeout(t)
  }, [query])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
      if (search) params.set('q', search)
      const [s, u] = await Promise.all([
        api.get<AdminStats>('/admin/stats'),
        api.get<UsersResponse>(`/admin/users?${params}`),
      ])
      setStats(s)
      setUsers(u.data)
      setMeta(u.meta)
      if (u.data.length === 0 && page > 1) setPage(page - 1)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { if (isAdmin) void load() }, [isAdmin, load])

  const remove = async () => {
    if (!toRemove) return
    setBusy(true)
    try {
      await api.delete(`/admin/users/${toRemove.id}`)
      showToast(`${toRemove.name}’s account was removed.`)
      setToRemove(null)
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (!isAdmin) {
    return <p role="alert" className="py-20 text-center text-sm text-slate-600">You don’t have access to this page.</p>
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard label="Total accounts" value={stats?.users ?? '–'} hint="registered so far" />
        <MetricCard label="New this week" value={stats?.newUsersLast7Days ?? '–'} hint="joined in the last 7 days" />
        <MetricCard label="Customers saved" value={stats?.leads ?? '–'} hint="across all accounts" />
      </div>

      <section aria-label="Accounts" className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Accounts</h2>
          <SearchBar label="Search accounts" placeholder="Name or email" value={query} onChange={setQuery} className="w-full sm:w-64" />
        </div>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 border-b border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
            <Button className="h-8" onClick={() => void load()}>Try again</Button>
          </div>
        )}

        {loading && users.length === 0 ? (
          <p role="status" className="px-4 py-14 text-center text-sm text-slate-500">Loading accounts…</p>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
            <SearchX className="size-6 text-slate-400" aria-hidden="true" />
            <p className="text-sm text-slate-500">No accounts match your search.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Name</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Email</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Role</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Joined</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">Customers</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const protectedRow = u.role === 'admin' || u.id === user?.id
                    return (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5">
                          <span className="flex items-center gap-2.5 font-medium text-slate-900"><Avatar name={u.name} size="sm" />{u.name}</span>
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{u.email}</td>
                        <td className="px-4 py-2.5">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${u.role === 'admin' ? 'bg-violet-50 text-violet-700' : 'bg-slate-100 text-slate-600'}`}>
                            {u.role === 'admin' ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">{formatDate(u.createdAt)}</td>
                        <td className={`px-4 py-2.5 ${u.leadCount === 0 ? 'text-amber-700' : 'text-slate-600'}`}>{u.leadCount}</td>
                        <td className="px-4 py-2.5 text-right">
                          {protectedRow ? (
                            <span className="text-slate-300">–</span>
                          ) : (
                            <button type="button" onClick={() => setToRemove(u)} aria-label={`Remove ${u.name}`} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-rose-700 hover:bg-rose-50">
                              <Trash2 className="size-4" aria-hidden="true" />Remove
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={meta.totalPages} total={meta.total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </section>

      <ConfirmationDialog
        open={toRemove !== null}
        title="Remove this account?"
        message={`${toRemove?.name} (${toRemove?.email}) will be permanently removed. If this person owns an organization, their whole team, customers, reminders, and activity are removed too. This canâ€™t be undone.`}
        confirmLabel={busy ? 'Removing…' : 'Remove account'}
        onConfirm={() => void remove()}
        onCancel={() => setToRemove(null)}
      />
    </div>
  )
}