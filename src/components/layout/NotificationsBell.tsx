import { useCallback, useEffect, useState } from 'react'
import { Bell } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { api } from '@/lib/api'
import type { NotificationItem } from '@/types/api'

export function NotificationsBell() {
  const { t } = useLanguage()
  const [items, setItems] = useState<NotificationItem[]>([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)

  const load = useCallback(async () => {
    if (document.visibilityState !== 'visible') return
    try {
      const res = await api.get<{ data: NotificationItem[]; unread: number }>('/notifications?limit=20')
      setItems(res.data)
      setUnread(res.unread)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    void load()
    const timer = window.setInterval(() => void load(), 60_000)
    return () => window.clearInterval(timer)
  }, [load])

  const markOne = async (id: string) => {
    await api.patch(`/notifications/${id}/read`)
    void load()
  }

  const markAll = async () => {
    await api.post('/notifications/read-all')
    void load()
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={t.notifications.title}
        onClick={() => { setOpen((o) => !o); if (!open) void load() }}
        className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
      >
        <Bell className="size-5" />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900">{t.notifications.title}</span>
            {unread > 0 && (
              <button type="button" onClick={() => void markAll()} className="text-xs text-indigo-700 hover:underline">
                {t.notifications.markAll}
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">{t.notifications.empty}</p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto">
              {items.map((n) => (
                <li
                  key={n.id}
                  onClick={() => { if (!n.readAt) void markOne(n.id) }}
                  className={`cursor-pointer rounded-md p-2 text-xs ${n.readAt ? 'text-slate-500' : 'bg-indigo-50 font-medium text-slate-900'}`}
                >
                  {t.notifications.kinds[n.kind](n.actorName, n.subject)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
