import { Activity } from '../models/Activity.js'
import { Customer } from '../models/Customer.js'
import { Deal } from '../models/Deal.js'
import { FollowUp } from '../models/FollowUp.js'
import { Invite } from '../models/Invite.js'
import { Lead } from '../models/Lead.js'
import { Notification } from '../models/Notification.js'
import { Task } from '../models/Task.js'
import { User } from '../models/User.js'
import { oid } from '../utils/objectId.js'
import { TenantRepository } from './tenantRepository.js'

export function repositoriesFor(organizationId: string) {
  const id = oid(organizationId)
  return {
    leads: new TenantRepository(Lead, id),
    customers: new TenantRepository(Customer, id),
    deals: new TenantRepository(Deal, id),
    tasks: new TenantRepository(Task, id),
    notifications: new TenantRepository(Notification, id),
    followUps: new TenantRepository(FollowUp, id),
    activities: new TenantRepository(Activity, id),
    users: new TenantRepository(User, id),
    invites: new TenantRepository(Invite, id),
  }
}
export type Repositories = ReturnType<typeof repositoriesFor>
export type LeadDoc = NonNullable<Awaited<ReturnType<Repositories['leads']['findOne']>>>
export type DealDoc = NonNullable<Awaited<ReturnType<Repositories['deals']['findOne']>>>
export type TaskDoc = NonNullable<Awaited<ReturnType<Repositories['tasks']['findOne']>>>
