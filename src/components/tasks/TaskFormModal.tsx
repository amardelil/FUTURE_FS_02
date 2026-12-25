import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Overlay } from '@/components/ui/Overlay'
import { useAuth } from '@/context/AuthContext'
import { useLanguage } from '@/context/LanguageContext'
import { useMembers } from '@/hooks/useMembers'
import { usePermission } from '@/hooks/usePermission'
import { ApiError, api } from '@/lib/api'
import { toLocalInput, tomorrowAtNine } from '@/lib/datetime'
import { errorMessage } from '@/lib/errors'
import type { Priority } from '@/types'
import type { Customer, Task } from '@/types/api'

interface Link { customerId?: string; dealId?: string; label: string }

interface Props {
  open: boolean
  task: Task | null
  link?: Link
  onClose: () => void
  onSaved: () => void
}

const field = 'h-9 w-full rounded-md border border-slate-300 bg-white px-3 text-sm hover:border-slate-400 focus:border-indigo-600'
const label = 'mb-1 block text-sm font-medium text-slate-700'

export function TaskFormModal({ open, task, link, onClose, onSaved }: Props) {
  const { t } = useLanguage()
  const k = t.tasks
  const { user } = useAuth()
  const { can } = usePermission()
  const { members } = useMembers()
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [assignee, setAssignee] = useState('')
  const [customer, setCustomer] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const canAssign = can('task:assign')

  useEffect(() => {
    if (!open) return
    setTitle(task?.title ?? '')
    setNotes(task?.notes ?? '')
    setDue(task ? toLocalInput(new Date(task.dueAt)) : tomorrowAtNine())
    setPriority(task?.priority ?? 'medium')
    setAssignee(task?.ownerId ?? user?.id ?? '')
    setCustomer(task?.customerId ?? '')
    setError(null)
  }, [open, task, user?.id])

  useEffect(() => {
    if (!open || task || link) return
    api.get<{ data: Customer[] }>('/customers?limit=100')
      .then((r) => setCustomers(r.data))
      .catch(() => undefined)
  }, [open, task, link])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const dueDate = new Date(due)
    if (!due || Number.isNaN(dueDate.getTime())) { setError(k.fields.due); return }
    setBusy(true)
    setError(null)
    try {
      const base = { title: title.trim(), notes, dueAt: dueDate.toISOString(), priority }
      if (task) {
        await api.put(`/tasks/${task.id}`, base)
        if (canAssign && assignee && assignee !== task.ownerId) await api.patch(`/tasks/${task.id}/assign`, { ownerId: assignee })
      } else {
        const linkBody = link?.dealId
          ? { dealId: link.dealId }
          : link?.customerId
            ? { customerId: link.customerId }
            : customer
              ? { customerId: customer }
              : {}
        await api.post('/tasks', {
          ...base,
          ...linkBody,
          ...(canAssign && assignee && assignee !== user?.id ? { assigneeId: assignee } : {}),
        })
      }
      onSaved()
    } catch (err) {
      setError(err instanceof ApiError ? (Object.values(err.details ?? {})[0]?.[0] ?? err.message) : errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay
      open={open}
      onClose={onClose}
      title={task ? k.editTitle : k.add}
      variant="modal"
      footer={<><Button onClick={onClose}>{k.cancel}</Button><Button variant="primary" type="submit" form="task-form" disabled={busy}>{busy ? k.saving : k.save}</Button></>}
    >
      <form id="task-form" onSubmit={submit} noValidate className="space-y-4">
        {error && <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <div><label htmlFor="task-title" className={label}>{k.fields.title}</label><input id="task-title" maxLength={160} className={field} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="task-due" className={label}>{k.fields.due}</label><input id="task-due" type="datetime-local" className={field} value={due} onChange={(e) => setDue(e.target.value)} /></div>
          <div>
            <label htmlFor="task-priority" className={label}>{k.fields.priority}</label>
            <select id="task-priority" className={field} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {(['high', 'medium', 'low'] as const).map((p) => <option key={p} value={p}>{t.priority[p]}</option>)}
            </select>
          </div>
        </div>
        {canAssign && (
          <div>
            <label htmlFor="task-assignee" className={label}>{k.fields.assignee}</label>
            <select id="task-assignee" className={field} value={assignee} onChange={(e) => setAssignee(e.target.value)}>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
          </div>
        )}
        {!task && (
          <div>
            <p className={label}>{k.fields.customer}</p>
            {link
              ? <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">{link.label}</p>
              : (
                <select aria-label={k.fields.customer} className={field} value={customer} onChange={(e) => setCustomer(e.target.value)}>
                  <option value="">{k.notLinked}</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              )}
          </div>
        )}
        <div><label htmlFor="task-notes" className={label}>{k.fields.notes}</label><textarea id="task-notes" rows={3} maxLength={500} className={`${field} h-auto py-2`} value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
      </form>
    </Overlay>
  )
}
