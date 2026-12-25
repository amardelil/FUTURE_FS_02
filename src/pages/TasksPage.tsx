import { useCallback, useEffect, useState } from 'react'
import { Check, ListChecks, Plus, Trash2 } from 'lucide-react'
import { TaskFormModal } from '@/components/tasks/TaskFormModal'
import { Button } from '@/components/ui/Button'
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchBar } from '@/components/ui/SearchBar'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { Priority } from '@/types'
import type { Task, TaskSummary } from '@/types/api'

type Tab = 'open' | 'overdue' | 'done'
const PAGE_SIZE = 10
const select = 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400'

export function TasksPage() {
  const { t } = useLanguage()
  const k = t.tasks
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members, nameOf } = useMembers()
  const [tab, setTab] = useState<Tab>('open')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [owner, setOwner] = useState('')
  const [priority, setPriority] = useState<Priority | ''>('')
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<Task[]>([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [summary, setSummary] = useState<TaskSummary>({ open: 0, overdue: 0, dueSoon: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null })
  const [toDelete, setToDelete] = useState<Task | null>(null)

  const showOwners = can('task:assign')

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearch(query); setPage(1) }, 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ status: tab, page: String(page), limit: String(PAGE_SIZE) })
      if (tab === 'done') { params.set('sort', 'completedAt'); params.set('order', 'desc') }
      if (search) params.set('q', search)
      if (owner) params.set('owner', owner)
      if (priority) params.set('priority', priority)
      const [list, counts] = await Promise.all([
        api.get<{ data: Task[]; meta: { total: number; totalPages: number } }>(`/tasks?${params}`),
        api.get<TaskSummary>('/tasks/summary'),
      ])
      setRows(list.data)
      setMeta(list.meta)
      setSummary(counts)
      if (list.data.length === 0 && page > 1) setPage(page - 1)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [tab, page, search, owner, priority])

  useEffect(() => { void load() }, [load])

  const toggle = async (task: Task) => {
    try {
      await api.patch(`/tasks/${task.id}/complete`, { completed: !task.completedAt })
      showToast(task.completedAt ? k.toast.reopened : k.toast.done)
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const remove = async () => {
    const target = toDelete
    if (!target) return
    setToDelete(null)
    try {
      await api.delete(`/tasks/${target.id}`)
      showToast(k.toast.deleted)
      await load()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const tabs: { id: Tab; count?: number }[] = [
    { id: 'open', count: summary.open },
    { id: 'overdue', count: summary.overdue },
    { id: 'done' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{k.subtitle}</p>
        {can('task:create') && (
          <Button variant="primary" onClick={() => setForm({ open: true, task: null })}>
            <Plus className="size-4" aria-hidden="true" />{k.add}
          </Button>
        )}
      </div>

      <section aria-label={k.title} className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          {tabs.map((tabItem) => (
            <button
              key={tabItem.id}
              type="button"
              onClick={() => { setTab(tabItem.id); setPage(1) }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === tabItem.id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {k.tabs[tabItem.id]}{tabItem.count !== undefined && ` (${tabItem.count})`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
          <SearchBar label={k.searchPlaceholder} placeholder={k.searchPlaceholder} value={query} onChange={setQuery} className="w-full sm:w-64" />
          {showOwners && (
            <select aria-label={k.fields.assignee} className={select} value={owner} onChange={(e) => { setOwner(e.target.value); setPage(1) }}>
              <option value="">{k.allPeople}</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          )}
          <select aria-label={k.fields.priority} className={select} value={priority} onChange={(e) => { setPriority(e.target.value as Priority | ''); setPage(1) }}>
            <option value="">{k.allPriorities}</option>
            {(['high', 'medium', 'low'] as const).map((p) => <option key={p} value={p}>{t.priority[p]}</option>)}
          </select>
        </div>

        {error && (
          <div role="alert" className="flex items-center justify-between gap-3 border-b border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}<Button className="h-8" onClick={() => void load()}>OK</Button>
          </div>
        )}

        {loading && rows.length === 0 ? (
          <p role="status" className="px-4 py-12 text-center text-sm text-slate-500">{k.loading}</p>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <ListChecks className="size-6 text-slate-400" aria-hidden="true" />
            <p className="text-sm text-slate-600">{k.empty[tab]}</p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-slate-100">
              {rows.map((task) => (
                <li key={task.id} className="flex items-start gap-3 px-4 py-3">
                  {can('task:edit') && (
                    <button
                      type="button"
                      aria-label={task.completedAt ? k.markNotDone : k.markDone}
                      onClick={() => void toggle(task)}
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border ${task.completedAt ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 bg-white hover:border-indigo-600'}`}
                    >
                      {task.completedAt && <Check className="size-3.5" />}
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium ${task.completedAt ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{task.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5">{t.priority[task.priority]}</span>
                      <span className={task.overdue ? 'font-medium text-rose-700' : ''}>
                        {task.overdue ? k.overdue : k.dueLabel}: {formatDateTime(task.dueAt)}
                      </span>
                      {task.customerName && <span>· {task.customerName}</span>}
                      {task.dealTitle && <span>· {task.dealTitle}</span>}
                      {showOwners && <span>· {nameOf(task.ownerId) ?? ''}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {can('task:edit') && (
                      <Button className="h-8" onClick={() => setForm({ open: true, task })}>{t.customers.edit}</Button>
                    )}
                    {can('task:delete') && (
                      <button type="button" aria-label={k.delete} onClick={() => setToDelete(task)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-700">
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            <Pagination page={page} totalPages={meta.totalPages} total={meta.total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </section>

      <TaskFormModal
        open={form.open}
        task={form.task}
        onClose={() => setForm({ open: false, task: null })}
        onSaved={() => { setForm({ open: false, task: null }); showToast(form.task ? k.toast.saved : k.toast.added); void load() }}
      />

      <ConfirmationDialog
        open={toDelete !== null}
        title={k.deleteTitle}
        message={k.deleteBody(toDelete?.title ?? '')}
        confirmLabel={k.delete}
        onConfirm={() => void remove()}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}
