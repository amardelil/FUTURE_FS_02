import { useCallback, useEffect, useState } from 'react'
import { Plus, SearchX, Users } from 'lucide-react'
import { CustomerDrawer } from '@/components/customers/CustomerDrawer'
import { CustomerForm } from '@/components/customers/CustomerForm'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog'
import { Overlay } from '@/components/ui/Overlay'
import { Pagination } from '@/components/ui/Pagination'
import { SearchBar } from '@/components/ui/SearchBar'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { ApiError, api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { Customer, CustomerInput } from '@/types/api'

const PAGE_SIZE = 10
const select = 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400'

interface ListResponse { data: Customer[]; meta: { total: number; totalPages: number } }

export function CustomersPage() {
  const { t } = useLanguage()
  const c = t.customers
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members, nameOf } = useMembers()
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState('')
  const [owner, setOwner] = useState('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<Customer[]>([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [tags, setTags] = useState<{ tag: string; count: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null })
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<Customer | null>(null)

  const showOwners = can('customer:assign')
  const hasFilters = Boolean(search || tag || owner)

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearch(query); setPage(1) }, 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) })
      if (search) params.set('q', search)
      if (tag) params.set('tag', tag)
      if (owner) params.set('owner', owner)
      const [list, tagList] = await Promise.all([
        api.get<ListResponse>(`/customers?${params}`),
        api.get<{ data: { tag: string; count: number }[] }>('/customers/tags'),
      ])
      setRows(list.data)
      setMeta(list.meta)
      setTags(tagList.data)
      if (list.data.length === 0 && page > 1) setPage(page - 1)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [page, search, tag, owner])

  useEffect(() => { void load() }, [load])

  const save = async (values: CustomerInput): Promise<string | null> => {
    setSaving(true)
    try {
      if (form.customer) await api.put(`/customers/${form.customer.id}`, values)
      else await api.post('/customers', values)
      showToast(form.customer ? c.toast.saved : c.toast.added)
      setForm({ open: false, customer: null })
      setReloadKey((k) => k + 1)
      await load()
      return null
    } catch (e) {
      return e instanceof ApiError ? (Object.values(e.details ?? {})[0]?.[0] ?? e.message) : errorMessage(e)
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    const target = toDelete
    if (!target) return
    setToDelete(null)
    try {
      await api.delete(`/customers/${target.id}`)
      showToast(c.toast.deleted)
      setSelectedId(null)
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{c.subtitle}</p>
        {can('customer:create') && <Button variant="primary" onClick={() => setForm({ open: true, customer: null })}><Plus className="size-4" aria-hidden="true" />{c.add}</Button>}
      </div>

      <section aria-label={c.title} className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-4">
          <SearchBar label={c.searchPlaceholder} placeholder={c.searchPlaceholder} value={query} onChange={setQuery} className="w-full sm:w-72" />
          <select aria-label={c.allTags} className={select} value={tag} onChange={(e) => { setTag(e.target.value); setPage(1) }}>
            <option value="">{c.allTags}</option>
            {tags.map((x) => <option key={x.tag} value={x.tag}>{x.tag} ({x.count})</option>)}
          </select>
          {showOwners && (
            <select aria-label={c.assignedTo} className={select} value={owner} onChange={(e) => { setOwner(e.target.value); setPage(1) }}>
              <option value="">{c.allOwners}</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          )}
        </div>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 border-b border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}<Button className="h-8" onClick={() => void load()}>OK</Button>
          </div>
        )}

        {loading && rows.length === 0 ? (
          <p role="status" className="px-4 py-14 text-center text-sm text-slate-500">{c.loading}</p>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
            {hasFilters ? <SearchX className="size-6 text-slate-400" aria-hidden="true" /> : <Users className="size-6 text-slate-400" aria-hidden="true" />}
            <p className="text-sm font-medium text-slate-900">{hasFilters ? c.noMatch : c.emptyTitle}</p>
            {!hasFilters && <p className="max-w-sm text-sm text-slate-500">{c.emptyBody}</p>}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">{c.columns.name}</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">{c.columns.company}</th>
                    <th scope="col" className="px-4 py-2.5 text-left font-medium">{c.columns.tags}</th>
                    {showOwners && <th scope="col" className="px-4 py-2.5 text-left font-medium">{c.columns.owner}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <button type="button" onClick={() => setSelectedId(r.id)} className="flex items-center gap-2.5 text-left font-medium text-slate-900 hover:text-indigo-700">
                          <Avatar name={r.name} size="sm" />{r.name}
                        </button>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">{r.company || '-'}</td>
                      <td className="px-4 py-2.5">
                        <ul className="flex flex-wrap gap-1">{r.tags.slice(0, 3).map((x) => <li key={x} className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{x}</li>)}</ul>
                      </td>
                      {showOwners && <td className="px-4 py-2.5 text-slate-600">{nameOf(r.ownerId) ?? '-'}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} totalPages={meta.totalPages} total={meta.total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </section>

      <CustomerDrawer
        customerId={selectedId}
        reloadKey={reloadKey}
        onClose={() => setSelectedId(null)}
        onEdit={(customer) => setForm({ open: true, customer })}
        onDelete={(customer) => setToDelete(customer)}
        onChanged={() => void load()}
      />

      <Overlay
        open={form.open}
        onClose={() => setForm({ open: false, customer: null })}
        title={form.customer ? c.editTitle : c.add}
        variant="modal"
        footer={
          <>
            <Button onClick={() => setForm({ open: false, customer: null })}>{c.cancel}</Button>
            <Button variant="primary" type="submit" form="customer-form" disabled={saving}>{saving ? c.saving : c.save}</Button>
          </>
        }
      >
        <CustomerForm key={form.customer?.id ?? 'new'} formId="customer-form" initial={form.customer} onSubmit={save} />
      </Overlay>

      <ConfirmationDialog
        open={toDelete !== null}
        title={c.deleteTitle}
        message={c.deleteBody(toDelete?.name ?? '')}
        confirmLabel={c.delete}
        onConfirm={() => void remove()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}