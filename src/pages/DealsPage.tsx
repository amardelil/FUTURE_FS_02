import { useCallback, useEffect, useState, type DragEvent } from 'react'
import { Plus, Settings } from 'lucide-react'
import { DealCard } from '@/components/deals/DealCard'
import { DealDrawer } from '@/components/deals/DealDrawer'
import { DealFormModal } from '@/components/deals/DealFormModal'
import { StagesDialog } from '@/components/deals/StagesDialog'
import { Button } from '@/components/ui/Button'
import { ConfirmationDialog } from '@/components/ui/ConfirmationDialog'
import { Pagination } from '@/components/ui/Pagination'
import { SearchBar } from '@/components/ui/SearchBar'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { useStages } from '@/hooks/useStages'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDate } from '@/lib/format'
import { formatMoney } from '@/lib/money'
import type { BoardColumn, Deal } from '@/types/api'

type Tab = 'board' | 'won' | 'lost'
const PER_STAGE = 30
const select = 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400'

/** Where a dragged card would land among the other cards of a column, from the pointer's height. */
function indexAt(list: HTMLElement, y: number, skipId: string | null): number {
  const cards = [...list.querySelectorAll<HTMLElement>('[data-deal-id]')].filter((el) => el.dataset.dealId !== skipId)
  const index = cards.findIndex((el) => { const r = el.getBoundingClientRect(); return y < r.top + r.height / 2 })
  return index === -1 ? cards.length : index
}

function applyMove(cols: BoardColumn[], id: string, stageKey: string, afterId: string | null, beforeId: string | null): BoardColumn[] {
  const moving = cols.flatMap((c) => c.deals).find((x) => x.id === id)
  if (!moving) return cols
  return cols.map((c) => {
    const rest = c.deals.filter((x) => x.id !== id)
    const removed = rest.length !== c.deals.length
    if (c.key !== stageKey) return removed ? { ...c, deals: rest, count: c.count - 1 } : c
    const at = afterId ? rest.findIndex((x) => x.id === afterId) + 1 : beforeId ? Math.max(rest.findIndex((x) => x.id === beforeId), 0) : rest.length
    return { ...c, deals: [...rest.slice(0, at), { ...moving, stageKey }, ...rest.slice(at)], count: removed ? c.count : c.count + 1 }
  })
}

export function DealsPage() {
  const { t, language } = useLanguage()
  const d = t.deals
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members } = useMembers()
  const { stages, reload: reloadStages } = useStages()
  const [tab, setTab] = useState<Tab>('board')
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState('')
  const [owner, setOwner] = useState('')
  const [page, setPage] = useState(1)
  const [columns, setColumns] = useState<BoardColumn[]>([])
  const [closed, setClosed] = useState<{ rows: Deal[]; total: number; totalPages: number }>({ rows: [], total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [form, setForm] = useState<{ open: boolean; deal: Deal | null }>({ open: false, deal: null })
  const [stagesOpen, setStagesOpen] = useState(false)
  const [toDelete, setToDelete] = useState<Deal | null>(null)
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<{ stageKey: string; index: number } | null>(null)

  const canEdit = can('deal:edit')

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearch(query); setPage(1) }, 300)
    return () => window.clearTimeout(timer)
  }, [query])

  const filters = useCallback(() => {
    const p = new URLSearchParams()
    if (search) p.set('q', search)
    if (owner) p.set('owner', owner)
    return p
  }, [search, owner])

  const load = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true)
    setError(null)
    try {
      const params = filters()
      if (tab === 'board') {
        params.set('perStage', String(PER_STAGE))
        setColumns((await api.get<{ stages: BoardColumn[] }>(`/deals/board?${params}`)).stages)
      } else {
        params.set('status', tab); params.set('sort', 'closedAt'); params.set('order', 'desc'); params.set('page', String(page)); params.set('limit', '10')
        const res = await api.get<{ data: Deal[]; meta: { total: number; totalPages: number } }>(`/deals?${params}`)
        setClosed({ rows: res.data, total: res.meta.total, totalPages: res.meta.totalPages })
      }
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [tab, page, filters])

  useEffect(() => { void load() }, [load])

  const refreshAfterChange = () => { setReloadKey((k) => k + 1); void load(true) }

  const moveDeal = async (id: string, stageKey: string, afterId: string | null, beforeId: string | null) => {
    const previous = columns
    setColumns(applyMove(columns, id, stageKey, afterId, beforeId))
    try {
      await api.patch(`/deals/${id}/move`, { stageKey, afterId, beforeId })
      void load(true) // refresh exact totals and server order
    } catch (e) {
      setColumns(previous)
      showToast(errorMessage(e), 'error')
    }
  }

  const moveToEnd = (deal: Deal, stageKey: string) => {
    const target = columns.find((c) => c.key === stageKey)
    const rest = target?.deals.filter((x) => x.id !== deal.id) ?? []
    void moveDeal(deal.id, stageKey, rest[rest.length - 1]?.id ?? null, null)
  }

  const onDragOver = (e: DragEvent<HTMLElement>, key: string) => {
    if (!dragId) return
    e.preventDefault()
    const list = e.currentTarget.querySelector<HTMLElement>('[data-list]')
    const index = list ? indexAt(list, e.clientY, dragId) : 0
    setOver((prev) => (prev?.stageKey === key && prev.index === index ? prev : { stageKey: key, index }))
  }

  const onDrop = (e: DragEvent<HTMLElement>, key: string) => {
    e.preventDefault()
    if (!dragId || !over) return
    const rest = columns.find((c) => c.key === key)?.deals.filter((x) => x.id !== dragId) ?? []
    const id = dragId
    const at = over.index
    setDragId(null)
    setOver(null)
    void moveDeal(id, key, rest[at - 1]?.id ?? null, rest[at]?.id ?? null)
  }

  const showMore = async (col: BoardColumn) => {
    const params = filters()
    params.set('status', 'open'); params.set('stageKey', col.key); params.set('sort', 'position'); params.set('order', 'asc')
    params.set('limit', String(PER_STAGE)); params.set('page', String(Math.floor(col.deals.length / PER_STAGE) + 1))
    try {
      const res = await api.get<{ data: Deal[] }>(`/deals?${params}`)
      setColumns((cols) => cols.map((c) => (c.key === col.key ? { ...c, deals: [...c.deals, ...res.data.filter((x) => !c.deals.some((y) => y.id === x.id))] } : c)))
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const remove = async () => {
    const target = toDelete
    if (!target) return
    setToDelete(null)
    try {
      await api.delete(`/deals/${target.id}`)
      showToast(d.toast.deleted)
      setSelectedId(null)
      void load(true)
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  const tabs: Tab[] = ['board', 'won', 'lost']

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{d.subtitle}</p>
        <div className="flex gap-2">
          {can('pipeline:manage') && <Button onClick={() => setStagesOpen(true)}><Settings className="size-4" aria-hidden="true" />{d.stagesButton}</Button>}
          {can('deal:create') && <Button variant="primary" onClick={() => setForm({ open: true, deal: null })}><Plus className="size-4" aria-hidden="true" />{d.add}</Button>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label={d.title} className="flex gap-1 rounded-md bg-slate-100 p-1">
          {tabs.map((k) => (
            <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setPage(1) }} className={`rounded px-3 py-1 text-sm font-medium ${tab === k ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{d.tabs[k]}</button>
          ))}
        </div>
        <SearchBar label={d.searchPlaceholder} placeholder={d.searchPlaceholder} value={query} onChange={setQuery} className="w-full sm:w-64" />
        {can('deal:assign') && (
          <select aria-label={d.assignedTo} className={select} value={owner} onChange={(e) => { setOwner(e.target.value); setPage(1) }}>
            <option value="">{d.allOwners}</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {error}<Button className="h-8" onClick={() => void load()}>OK</Button>
        </div>
      )}

      {loading && <p role="status" className="py-10 text-center text-sm text-slate-500">{d.loading}</p>}

      {!loading && tab === 'board' && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const active = over?.stageKey === col.key
            let slot = -1
            return (
              <section
                key={col.key}
                aria-label={col.name}
                onDragOver={(e) => onDragOver(e, col.key)}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((o) => (o?.stageKey === col.key ? null : o)) }}
                onDrop={(e) => onDrop(e, col.key)}
                className={`w-72 shrink-0 rounded-lg border p-2 ${active ? 'border-indigo-400 bg-indigo-50/50' : 'border-slate-200 bg-slate-100/60'}`}
              >
                <header className="px-2 py-1.5">
                  <h2 className="flex items-baseline justify-between text-sm font-semibold text-slate-800">
                    {col.name}<span className="text-xs font-normal text-slate-500">{d.dealsCount(col.count)}</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    {col.probability}%{col.totals.length > 0 && ' · '}{col.totals.map((x) => formatMoney(x.value, x.currency, language)).join(' + ')}
                  </p>
                </header>
                <div data-list className="min-h-16 space-y-2">
                  {col.deals.map((deal) => {
                    const dragging = deal.id === dragId
                    if (!dragging) slot += 1
                    const marker = active && !dragging && over?.index === slot
                    return (
                      <div key={deal.id}>
                        {marker && <div aria-hidden="true" className="mb-2 h-0.5 rounded bg-indigo-500" />}
                        <DealCard
                          deal={deal}
                          stages={stages}
                          canEdit={canEdit}
                          dragging={dragging}
                          onOpen={() => setSelectedId(deal.id)}
                          onMove={(key) => moveToEnd(deal, key)}
                          onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', deal.id); setDragId(deal.id) }}
                          onDragEnd={() => { setDragId(null); setOver(null) }}
                        />
                      </div>
                    )
                  })}
                  {active && over?.index === slot + 1 && <div aria-hidden="true" className="h-0.5 rounded bg-indigo-500" />}
                  {col.deals.length === 0 && !active && <p className="px-2 py-4 text-center text-xs text-slate-500">{d.columnEmpty}</p>}
                </div>
                {col.deals.length < col.count && <Button className="mt-2 h-8 w-full" onClick={() => void showMore(col)}>{d.showMore}</Button>}
              </section>
            )
          })}
        </div>
      )}

      {!loading && tab !== 'board' && (
        <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
          {closed.rows.length === 0 ? (
            <p className="px-4 py-14 text-center text-sm text-slate-500">{d.noClosed}</p>
          ) : (
            <>
              <ul className="divide-y divide-slate-100">
                {closed.rows.map((deal) => (
                  <li key={deal.id}>
                    <button type="button" onClick={() => setSelectedId(deal.id)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left hover:bg-slate-50">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-slate-900">{deal.title}</span>
                        <span className="block truncate text-xs text-slate-500">{deal.customerName}{deal.closeReason && ` · ${deal.closeReason}`}</span>
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{formatMoney(deal.value, deal.currency, language)}</span>
                      <span className="text-xs text-slate-500">{deal.closedAt ? formatDate(deal.closedAt) : ''}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <Pagination page={page} totalPages={closed.totalPages} total={closed.total} pageSize={10} onChange={setPage} />
            </>
          )}
        </section>
      )}

      <DealDrawer
        dealId={selectedId}
        reloadKey={reloadKey}
        stages={stages}
        onClose={() => setSelectedId(null)}
        onEdit={(deal) => setForm({ open: true, deal })}
        onDelete={(deal) => setToDelete(deal)}
        onChanged={() => void load(true)}
      />

      <DealFormModal
        open={form.open}
        deal={form.deal}
        onClose={() => setForm({ open: false, deal: null })}
        onSaved={() => { showToast(form.deal ? d.toast.saved : d.toast.added); setForm({ open: false, deal: null }); refreshAfterChange() }}
      />

      <StagesDialog open={stagesOpen} stages={stages} onClose={() => setStagesOpen(false)} onSaved={() => { showToast(d.toast.stagesSaved); setStagesOpen(false); void reloadStages(); void load(true) }} />

      <ConfirmationDialog open={toDelete !== null} title={d.deleteTitle} message={d.deleteBody(toDelete?.title ?? '')} confirmLabel={d.delete} onConfirm={() => void remove()} onCancel={() => setToDelete(null)} />
    </div>
  )
}
