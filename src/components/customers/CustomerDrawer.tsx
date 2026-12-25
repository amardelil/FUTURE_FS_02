import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { HistoryTimeline } from '@/components/history/HistoryTimeline'
import { LogActivityForm } from '@/components/history/LogActivityForm'
import { TasksSection } from '@/components/tasks/TasksSection'
import { Building2, Mail, Pencil, Phone, Trash2, Plus } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Overlay } from '@/components/ui/Overlay'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import type { Activity } from '@/types'
import type { Customer, Deal } from '@/types/api'
import { DealFormModal } from '@/components/deals/DealFormModal'
import { formatMoney } from '@/lib/money'

interface Props {
  customerId: string | null
  reloadKey: number
  onClose: () => void
  onEdit: (customer: Customer) => void
  onDelete: (customer: Customer) => void
  onChanged: () => void
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-slate-100 py-4 first:border-0 first:pt-0">
    <h3 className="mb-2 text-sm font-semibold text-slate-900">{title}</h3>
    {children}
  </section>
)

export function CustomerDrawer({ customerId, reloadKey, onClose, onEdit, onDelete, onChanged }: Props) {
  const { t, language } = useLanguage()
  const c = t.customers
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members } = useMembers()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [timeline, setTimeline] = useState<Activity[]>([])
  const [error, setError] = useState<string | null>(null)

  const [deals, setDeals] = useState<Deal[]>([])
  const [dealFormOpen, setDealFormOpen] = useState(false)
  const load = useCallback(async () => {
    if (!customerId) return
    try {
      const [profile, history, dealList] = await Promise.all([
        api.get<{ customer: Customer }>(`/customers/${customerId}`),
        api.get<{ data: Activity[] }>(`/customers/${customerId}/timeline`),
        api.get<{ data: Deal[] }>(`/deals?customerId=${customerId}&limit=20`),
      ])
      setDeals(dealList.data)
      setCustomer(profile.customer)
      setTimeline(history.data)
      setError(null)
    } catch (e) {
      setError(errorMessage(e))
    }
  }, [customerId])

  useEffect(() => {
    setCustomer(null)
    setDeals([])
    setTimeline([])
    void load()
  }, [load, reloadKey])

  const assign = async (ownerId: string) => {
    if (!customer) return
    try {
      await api.patch(`/customers/${customer.id}/assign`, { ownerId })
      showToast(c.assignDone)
      await load()
      onChanged()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  return (
    <Overlay
      open={customerId !== null}
      onClose={onClose}
      title={c.title}
      variant="drawer"
      footer={customer && (
        <>
          {can('customer:delete') && (
            <Button variant="ghost" className="mr-auto text-rose-700 hover:bg-rose-50" onClick={() => onDelete(customer)}><Trash2 className="size-4" />{c.delete}</Button>
          )}
          {can('customer:edit') && <Button variant="primary" onClick={() => onEdit(customer)}><Pencil className="size-4" />{c.edit}</Button>}
        </>
      )}
    >
      {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {!customer && !error && <p role="status" className="text-sm text-slate-500">{c.loading}</p>}
      {customer && (
        <>
          <div className="mb-4 flex items-center gap-3">
            <Avatar name={customer.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-slate-900">{customer.name}</p>
              <p className="truncate text-sm text-slate-500">{customer.company}</p>
            </div>
          </div>

          <Section title={c.fields.email}>
            <dl className="space-y-2 text-sm text-slate-700">
              <div className="flex items-center gap-2"><Mail className="size-4 text-slate-400" aria-hidden="true" /><dt className="sr-only">{c.fields.email}</dt><dd>{customer.email ? <a className="text-indigo-700 hover:underline" href={`mailto:${customer.email}`}>{customer.email}</a> : '-'}</dd></div>
              <div className="flex items-center gap-2"><Phone className="size-4 text-slate-400" aria-hidden="true" /><dt className="sr-only">{c.fields.phone}</dt><dd>{customer.phone || '-'}</dd></div>
              <div className="flex items-center gap-2"><Building2 className="size-4 text-slate-400" aria-hidden="true" /><dt className="sr-only">{c.fields.company}</dt><dd>{customer.company || '-'}</dd></div>
            </dl>
            {customer.leadId && <p className="mt-2 text-xs text-slate-500">{c.fromProspect}</p>}
          </Section>

          {can('customer:assign') && (
            <Section title={c.assignedTo}>
              <select aria-label={c.assignedTo} className="h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm" value={customer.ownerId} onChange={(e) => void assign(e.target.value)}>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Section>
          )}

          {customer.tags.length > 0 && (
            <Section title={c.fields.tags}>
              <ul className="flex flex-wrap gap-1.5">
                {customer.tags.map((tag) => <li key={tag} className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">{tag}</li>)}
              </ul>
            </Section>
          )}

          {customer.contacts.length > 0 && (
            <Section title={c.contacts}>
              <ul className="space-y-2">
                {customer.contacts.map((k, i) => (
                  <li key={i} className="rounded-md border border-slate-200 p-2.5 text-sm">
                    <p className="font-medium text-slate-900">{k.name}{k.title && <span className="font-normal text-slate-500"> Â· {k.title}</span>}</p>
                    <p className="text-xs text-slate-500">{[k.email, k.phone].filter(Boolean).join(' Â· ')}</p>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title={t.deals.profileTitle}>
            {deals.length === 0 ? (
              <p className="text-sm text-slate-500">{t.deals.noDeals}</p>
            ) : (
              <ul className="space-y-2">
                {deals.map((x) => (
                  <li key={x.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-200 p-2.5 text-sm">
                    <span className="min-w-0"><span className="block truncate font-medium text-slate-900">{x.title}</span><span className="text-xs text-slate-500">{t.deals.status[x.status]}</span></span>
                    <span className="font-semibold text-slate-900">{formatMoney(x.value, x.currency, language)}</span>
                  </li>
                ))}
              </ul>
            )}
            {can('deal:create') && (
              <Button className="mt-3" onClick={() => setDealFormOpen(true)}><Plus className="size-4" aria-hidden="true" />{t.deals.add}</Button>
            )}
          </Section>
          <Section title={c.fields.notes}><p className="whitespace-pre-wrap text-sm text-slate-600">{customer.notes || '-'}</p></Section>
          <Section title={c.timeline}><LogActivityForm customerId={customer.id} onLogged={() => { void load(); onChanged() }} />
            <HistoryTimeline entries={timeline as unknown as import('@/types/api').TimelineEntry[]} emptyText={c.noTimeline} onDeleted={() => { void load(); onChanged() }} />
          </Section>
          <Section title={t.tasks.section}>
            <TasksSection customerId={customer.id} linkLabel={customer.name} onChanged={() => { void load(); onChanged() }} /></Section>
        </>
      )}
    {customer && (
        <DealFormModal
          open={dealFormOpen}
          deal={null}
          presetCustomer={{ id: customer.id, name: customer.name }}
          onClose={() => setDealFormOpen(false)}
          onSaved={() => { setDealFormOpen(false); void load() }}
        />
      )}
    </Overlay>
  )
}