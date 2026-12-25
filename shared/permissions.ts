export const ORG_ROLES = ['owner', 'admin', 'manager', 'rep'] as const
export type OrgRole = (typeof ORG_ROLES)[number]

export const PERMISSIONS = [
  'lead:view',
  'lead:create',
  'lead:edit',
  'lead:delete',
  'lead:assign',
  'lead:bulk',
  'lead:convert',
  'customer:view',
  'customer:create',
  'customer:edit',
  'customer:delete',
  'customer:assign',
  'deal:view',
  'deal:create',
  'deal:edit',
  'deal:delete',
  'deal:assign',
  'pipeline:manage',

  'followup:view',
  'followup:create',
  'followup:edit',
  'followup:delete',
  'activity:view',
  'activity:create',
  'activity:delete',
  'task:view',
  'task:create',
  'task:edit',
  'task:delete',
  'task:assign',
  'analytics:view',
  'team:view',
  'team:invite',
  'team:manage',
  'data:import',
  'data:export',
  'audit:view',
  'org:edit',
  'billing:manage',
  'ai:use',
] as const
export type Permission = (typeof PERMISSIONS)[number]

const rep: Permission[] = [
  'deal:view',
  'deal:create',
  'deal:edit',

  'lead:view',
  'lead:create',
  'lead:edit',
  'lead:convert',
  'customer:view',
  'customer:create',
  'customer:edit',
  'followup:view',
  'followup:create',
  'followup:edit',
  'followup:delete',
  'activity:view',
  'analytics:view',
  'ai:use',
  'activity:create',
  'task:view',
  'task:create',
  'task:edit',
  'task:delete',
]

const manager: Permission[] = [
  'deal:delete',
  'deal:assign',

  ...rep,
  'lead:delete',
  'lead:assign',
  'lead:bulk',
  'customer:delete',
  'customer:assign',
  'team:view',
  'data:import',
  'data:export',
  'activity:delete',
  'task:assign',
]

const admin: Permission[] = [...manager, 'team:invite', 'team:manage', 'audit:view', 'org:edit', 'pipeline:manage']

const owner: Permission[] = [...admin, 'billing:manage']

export const ROLE_PERMISSIONS: Record<OrgRole, readonly Permission[]> = { owner, admin, manager, rep }

export const can = (role: OrgRole | undefined, permission: Permission): boolean =>
  role !== undefined && ROLE_PERMISSIONS[role].includes(permission)

/** Which records a role may touch: everyone's in the organization, or only their own. */
export type RecordScope = 'all' | 'own'
export const recordScope = (role: OrgRole): RecordScope => (role === 'rep' ? 'own' : 'all')

export const INVITE_ROLES = ['admin', 'manager', 'rep'] as const

/** A role may invite or manage only roles strictly below it. Nobody can assign "owner". */
export const ASSIGNABLE_ROLES: Record<OrgRole, readonly OrgRole[]> = {
  owner: ['admin', 'manager', 'rep'],
  admin: ['manager', 'rep'],
  manager: [],
  rep: [],
}

export const canAssign = (actor: OrgRole | undefined, target: OrgRole): boolean =>
  actor !== undefined && ASSIGNABLE_ROLES[actor].includes(target)