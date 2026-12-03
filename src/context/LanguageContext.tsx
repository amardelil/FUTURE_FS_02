import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { am, en, type Copy, type Language } from '@/lib/copy'

const STORAGE_KEY = 'customerflow.language'
const COPY: Record<Language, Copy> = { en, am }

function readStored(): Language {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'en' || value === 'am') return value
  } catch { /* storage unavailable */ }
  return 'en'
}

interface LanguageValue {
  language: Language
  t: Copy
  setLanguage: (language: Language) => void
  toggleLanguage: () => void
}

const LanguageContext = createContext<LanguageValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(readStored)

  useEffect(() => {
    document.documentElement.lang = language
    try { localStorage.setItem(STORAGE_KEY, language) } catch { /* storage unavailable */ }
  }, [language])

  const toggleLanguage = useCallback(() => setLanguage((l) => (l === 'en' ? 'am' : 'en')), [])

  const value = useMemo(
    () => ({ language, t: COPY[language], setLanguage, toggleLanguage }),
    [language, toggleLanguage],
  )
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
