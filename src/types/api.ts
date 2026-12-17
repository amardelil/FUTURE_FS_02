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