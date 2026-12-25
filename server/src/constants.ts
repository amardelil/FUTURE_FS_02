export const LEAD_STATUSES = ['new', 'contacted', 'converted'] as const
export const LEAD_SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold email', 'Event', 'Social media'] as const
export const PRIORITIES = ['low', 'medium', 'high'] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]
export type LeadSource = (typeof LEAD_SOURCES)[number]
export type Priority = (typeof PRIORITIES)[number]

export const PLANS = ['free', 'pro'] as const

export type Plan = (typeof PLANS)[number]
export { ORG_ROLES, type OrgRole } from './permissions.js'

export const CURRENCIES = ['ETB', 'USD', 'EUR'] as const
export const DEFAULT_CURRENCY = 'ETB'
export const DEAL_STATUSES = ['open', 'won', 'lost'] as const

export type Currency = (typeof CURRENCIES)[number]
export type DealStatus = (typeof DEAL_STATUSES)[number]

export const LEGACY_ACTIVITY_TYPES = ['lead_created', 'lead_contacted', 'followup_scheduled', 'lead_converted', 'lead_updated'] as const
export const MANUAL_ACTIVITY_TYPES = ['call', 'meeting', 'email', 'note'] as const
export const EVENT_ACTIVITY_TYPES = ['deal_created', 'deal_stage_changed', 'deal_won', 'deal_lost', 'deal_reopened', 'task_completed'] as const
export const ACTIVITY_TYPES = [...LEGACY_ACTIVITY_TYPES, ...MANUAL_ACTIVITY_TYPES, ...EVENT_ACTIVITY_TYPES] as const

export const NOTIFICATION_KINDS = ['task_assigned', 'task_overdue', 'deal_assigned', 'lead_assigned', 'customer_assigned', 'followup_overdue'] as const
export const NOTIFICATION_REF_TYPES = ['task', 'deal', 'lead', 'customer', 'followup'] as const

export type ActivityType = (typeof ACTIVITY_TYPES)[number]
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number]
export type NotificationRefType = (typeof NOTIFICATION_REF_TYPES)[number]
