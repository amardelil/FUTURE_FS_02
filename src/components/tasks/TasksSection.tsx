import { useCallback, useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useLanguage } from '@/context/LanguageContext'
import { useUi } from '@/context/UiContext'
import { usePermission } from '@/hooks/usePermission'
import { api } from '@/lib/api'
import { errorMessage } from '@/lib/errors'
import { formatDateTime } from '@/lib/format'
import type { Task } from '@/types/api'
import { TaskFormModal } from './TaskFormModal'

interface Props {
  customerId?: string
  dealId?: string
  linkLabel: string
  onChanged: () => void
}

export function TasksSection({ customerId, dealId, linkLabel, onChanged }: Props) {
  const { t } = useLanguage()
  const k = t.tasks
  const { showToast } = useUi()
  const { can } = usePermission()
  const [tasks, setTasks] = useState<Task[]>([])
  const [formOpen, setFormOpen] = useState(false)

  const load = useCallback(async () => {
    try {
      const scope = dealId ? `dealId=${dealId}` : `customerId=${customerId}`
      setTasks((await api.get<{ data: Task[] }>(`/tasks?${scope}&status=open&limit=10`)).data)
    } catch { /* keep list */ }
  }, [customerId, dealId])

  useEffect(() => { void load() }, [load])

  const finish = async (task: Task) => {
    try {
      await api.patch(`/tasks/${task.id}/complete`, { completed: true })
      showToast(k.toast.done)
      await load()
      onChanged()
    } catch (e) {
      showToast(errorMessage(e), 'error')
    }
  }

  return (
    <div>
      {tasks.length === 0 ? <p className="text-sm text-slate-500">{k.noTasks}</p> : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-start gap-2.5 rounded-md border border-slate-200 p-2.5">
              {can('task:edit') && <input type="checkbox" aria-label={`${k.markDone}: ${task.title}`} className="mt-1 size-4 rounded border-slate-300" onChange={() => void finish(task)} checked={false} />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                <p className={`text-xs ${task.overdue ? 'font-medium text-rose-700' : 'text-slate-500'}`}>{task.overdue && `${k.overdue} · `}{k.dueLabel} {formatDateTime(task.dueAt)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {can('task:create') && <Button className="mt-3" onClick={() => setFormOpen(true)}><Plus className="size-4" aria-hidden="true" />{k.add}</Button>}
      <TaskFormModal
        open={formOpen}
        task={null}
        link={{ customerId, dealId, label: linkLabel }}
        onClose={() => setFormOpen(false)}
        onSaved={() => { setFormOpen(false); showToast(k.toast.added); void load(); onChanged() }}
      />
    </div>
  )
}
