import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/context/LanguageContext'
import type { Customer, CustomerContact, CustomerInput } from '@/types/api'

interface Props {
  formId: string
  initial: Customer | null
  /** Resolves to an error message to show, or null on success. */
  onSubmit: (values: CustomerInput) => Promise<string | null>
}

const field = 'h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'
const label = 'mb-1 block text-sm font-medium text-slate-700'

export function CustomerForm({ formId, initial, onSubmit }: Props) {
  const { t } = useLanguage()
  const c = t.customers
  const [name, setName] = useState(initial?.name ?? '')
  const [company, setCompany] = useState(initial?.company ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [tags, setTags] = useState(initial?.tags.join(', ') ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [contacts, setContacts] = useState<CustomerContact[]>(initial?.contacts ?? [])
  const [error, setError] = useState<string | null>(null)

  const setContact = (i: number, patch: Partial<CustomerContact>) =>
    setContacts((list) => list.map((k, idx) => (idx === i ? { ...k, ...patch } : k)))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    const message = await onSubmit({
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes,
      tags: tags.split(',').map((s) => s.trim()).filter(Boolean),
      contacts: contacts.filter((k) => k.name.trim()),
    })
    if (message) setError(message)
  }

  return (
    <form id={formId} onSubmit={submit} noValidate className="space-y-4">
      {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="cu-name" className={label}>{c.fields.name}</label><input id="cu-name" className={field} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label htmlFor="cu-company" className={label}>{c.fields.company}</label><input id="cu-company" className={field} value={company} onChange={(e) => setCompany(e.target.value)} /></div>
        <div><label htmlFor="cu-email" className={label}>{c.fields.email}</label><input id="cu-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label htmlFor="cu-phone" className={label}>{c.fields.phone}</label><input id="cu-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      </div>
      <div>
        <label htmlFor="cu-tags" className={label}>{c.fields.tags}</label>
        <input id="cu-tags" className={field} value={tags} onChange={(e) => setTags(e.target.value)} aria-describedby="cu-tags-help" />
        <p id="cu-tags-help" className="mt-1 text-xs text-slate-500">{c.fields.tagsHelp}</p>
      </div>
      <div>
        <label htmlFor="cu-notes" className={label}>{c.fields.notes}</label>
        <textarea id="cu-notes" rows={3} maxLength={1000} className={`${field} h-auto py-2`} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-slate-700">{c.contacts}</legend>
        {contacts.map((k, i) => (
          <div key={i} className="grid gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-2">
            <input aria-label={c.contactName} placeholder={c.contactName} className={field} value={k.name} onChange={(e) => setContact(i, { name: e.target.value })} />
            <input aria-label={c.contactTitle} placeholder={c.contactTitle} className={field} value={k.title} onChange={(e) => setContact(i, { title: e.target.value })} />
            <input aria-label={c.fields.email} placeholder={c.fields.email} type="email" className={field} value={k.email} onChange={(e) => setContact(i, { email: e.target.value })} />
            <div className="flex gap-2">
              <input aria-label={c.fields.phone} placeholder={c.fields.phone} type="tel" className={field} value={k.phone} onChange={(e) => setContact(i, { phone: e.target.value })} />
              <button type="button" aria-label={c.removeContact} onClick={() => setContacts((list) => list.filter((_, idx) => idx !== i))} className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-700"><Trash2 className="size-4" /></button>
            </div>
          </div>
        ))}
        {contacts.length < 20 && (
          <Button onClick={() => setContacts((list) => [...list, { name: '', email: '', phone: '', title: '' }])}><Plus className="size-4" aria-hidden="true" />{c.addContact}</Button>
        )}
      </fieldset>
    </form>
  )
}