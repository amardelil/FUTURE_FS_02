import { Activity } from '../models/Activity.js'
import { FollowUp } from '../models/FollowUp.js'
import { Invite } from '../models/Invite.js'
import { Lead } from '../models/Lead.js'
import { User } from '../models/User.js'
import { oid } from '../utils/objectId.js'
import { TenantRepository } from './tenantRepository.js'

export function repositoriesFor(organizationId: string) {
  const id = oid(organizationId)
  return {
    leads: new TenantRepository(Lead, id),
    followUps: new TenantRepository(FollowUp, id),
    activities: new TenantRepository(Activity, id),
    users: new TenantRepository(User, id),
    invites: new TenantRepository(Invite, id),
  }
}