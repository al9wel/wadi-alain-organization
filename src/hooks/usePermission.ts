import { useAuth } from "./useAuth";
import type { Action } from "@/constants/permissions";

/**
 * Checks whether the current authenticated user holds the specified backend permission.
 */
export function usePermission(action: Action): boolean {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) return false;
  if (user.isSuperAdmin) return true;

  return Array.isArray(user.permissions) && user.permissions.includes(action);
}

/**
 * Checks whether the current authenticated user holds at least one of the listed permissions.
 */
export function useHasAnyPermission(actions: readonly Action[]): boolean {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) return false;
  if (user.isSuperAdmin) return true;
  if (!Array.isArray(user.permissions)) return false;

  return actions.some((action) => user.permissions.includes(action));
}
