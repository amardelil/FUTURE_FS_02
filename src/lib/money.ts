import type { Language } from '@/lib/copy'

export function formatMoney(value: number, currency: string, language: Language = 'en'): string {
  try {
    return new Intl.NumberFormat(language === 'am' ? 'am-ET' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return `${currency} ${value.toFixed(2)}`
  }
}
