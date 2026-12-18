import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Building2, Mail, Pencil, Phone, Trash2 } from 'lucide-react'
import { ActivityTimeline } from '@/components/activity/ActivityTimeline'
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
import type { Customer } from '@/types/api'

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
  const { t } = useLanguage()
  const c = t.customers
  const { showToast } = useUi()
  const { can } = usePermission()
  const { members } = useMembers()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [timeline, setTimeline] = useState<Activity[]>([])
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!customerId) return
    try {
      const [profile, history] = await Promise.all([
        api.get<{ customer: Customer }>(`/customers/${customerId}`),
        api.get<{ data: Activity[] }>(`/customers/${customerId}/timeline`),
      ])
      setCustomer(profile.customer)
      setTimeline(history.data)
      setError(null)
    } catch (e) {
      setError(errorMessage(e))
    }
  }, [customerId])

  useEffect(() => {
    setCustomer(null)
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

          <Section title={c.fields.notes}><p className="whitespace-pre-wrap text-sm text-slate-600">{customer.notes || '-'}</p></Section>
          <Section title={c.timeline}><ActivityTimeline activities={timeline} emptyText={c.noTimeline} /></Section>
        </>
      )}
    </Overlay>
  )
}