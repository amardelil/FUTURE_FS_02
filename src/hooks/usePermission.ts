import { useAuth } from '@/context/AuthContext'
import { can, type Permission } from '@/lib/permissions'

/** UI mirror of the server rules. It only hides controls; the server still enforces everything. */
export function usePermission() {
  const { user } = useAuth()
  return { role: user?.orgRole, can: (permission: Permission) => can(user?.orgRole, permission) }
}