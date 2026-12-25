import type { Priority } from '@/types'
import type { OrgRole } from '@/lib/permissions'
import type { FollowUp } from './index'

export interface User {
  id: string
  name: string
  email: string
  role: 'user' | 'admin'
  orgRole: OrgRole
}

export type FollowUpInput = Pick<FollowUp, 'leadId' | 'scheduledAt' | 'notes' | 'priority'>

export interface AdminUser extends User {
  createdAt: string
  leadCount: number
}

export interface AdminStats {
  users: number
  newUsersLast7Days: number
  leads: number
}

export interface TeamMember extends User {
  createdAt: string
  isActive: boolean
}

export interface TeamInvite {
  id: string
  email: string
  role: OrgRole
  expiresAt: string
  createdAt: string
}

export interface CustomerContact {
  name: string
  email: string
  phone: string
  title: string
}

export interface Customer {
  id: string
  ownerId: string
  name: string
  company: string
  email: string
  phone: string
  source: string
  tags: string[]
  notes: string
  contacts: CustomerContact[]
  leadId?: string
  createdAt: string
  updatedAt: string
}

export type CustomerInput = Pick<Customer, 'name' | 'company' | 'email' | 'phone' | 'tags' | 'notes' | 'contacts'>

export type Currency = 'ETB' | 'USD' | 'EUR'
export type DealStatus = 'open' | 'won' | 'lost'

export interface PipelineStage {
  key: string
  name: string
  probability: number
}

export interface Deal {
  id: string
  customerId: string
  customerName: string
  ownerId: string
  title: string
  value: number
  currency: Currency
  stageKey: string
  status: DealStatus
  probability: number
  position: number
  expectedCloseDate: string | null
  closedAt: string | null
  closeReason: string
  notes: string
  createdAt: string
  updatedAt: string
}

export interface BoardColumn extends PipelineStage {
  count: number
  totals: { currency: Currency; value: number }[]
  deals: Deal[]
}

export interface DealInput {
  customerId: string
  title: string
  value: number
  currency: Currency
  stageKey?: string
  expectedCloseDate: string | null
  probability?: number
  notes: string
}

export type ActivityKind = 'call' | 'meeting' | 'email' | 'note'

export interface TimelineEntry {
  id: string
  type: string
  description: string
  ownerId: string
  leadId?: string
  customerId?: string
  dealId?: string
  meta?: Record<string, unknown>
  createdAt: string
}

export interface Task {
  id: string
  ownerId: string
  title: string
  notes: string
  dueAt: string
  priority: Priority
  completedAt: string | null
  customerId?: string
  dealId?: string
  customerName: string
  dealTitle: string
  overdue: boolean
  createdAt: string
}

export interface TaskSummary {
  open: number
  overdue: number
  dueSoon: number
}

export type NotificationKind =
  | 'task_assigned' | 'task_overdue' | 'deal_assigned' | 'lead_assigned' | 'customer_assigned' | 'followup_overdue'

export interface NotificationItem {
  id: string
  kind: NotificationKind
  subject: string
  actorName: string
  refType: 'task' | 'deal' | 'lead' | 'customer' | 'followup'
  refId: string
  readAt: string | null
  createdAt: string
}
