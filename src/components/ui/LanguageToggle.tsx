import { Globe } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { language, t, toggleLanguage } = useLanguage()
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t.language.switchAria}
      title={t.language.switchAria}
      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
      {!compact && <Globe className="size-4" aria-hidden="true" />}
      <span lang={language === 'en' ? 'am' : 'en'}>{t.language.toggleLabel}</span>
    </button>
  )
}
