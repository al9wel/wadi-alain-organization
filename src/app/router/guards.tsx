import type { ReactNode } from "react";
import { Navigate, Outlet } from "react-router-dom";
import type { Action } from "@/constants/permissions";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { useHasAnyPermission, usePermission } from "@/hooks/usePermission";
import { useUiSettings } from "@/hooks/useUiSettings";
import { Unauthorized } from "@/app/pages/Unauthorized";

interface ProtectedRouteProps {
  requiredPermissions?: readonly Action[];
  requireAll?: boolean;
}

export function ProtectedRoute({
  requiredPermissions,
  requireAll = false,
}: ProtectedRouteProps = {}) {
  const { isAuthenticated, user, mustChangePassword } = useAuth();
  const hasAnyPermission = useHasAnyPermission(requiredPermissions ?? []);

  // If user is required to change password first, redirect to change password route
  if (mustChangePassword) {
    return <Navigate to={ROUTES.PUBLIC.CHANGE_PASSWORD} replace />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.PUBLIC.AUTH} replace />;
  }

  if (requiredPermissions && requiredPermissions.length > 0 && !user.isSuperAdmin) {
    const userPermissions = Array.isArray(user.permissions) ? user.permissions : [];
    const isAllowed = requireAll
      ? requiredPermissions.every((permission) => userPermissions.includes(permission))
      : hasAnyPermission;

    if (!isAllowed) {
      return <Unauthorized />;
    }
  }

  return <Outlet />;
}

export function PublicRoute() {
  const { isAuthenticated, mustChangePassword } = useAuth();

  if (isAuthenticated && !mustChangePassword) {
    return <Navigate to={ROUTES.DASHBOARD.ROOT} replace />;
  }

  return <Outlet />;
}

export function UserAttachmentsRoute({ children }: { children: ReactNode }) {
  const { showUserAttachments } = useUiSettings();
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);

  if (!showUserAttachments) {
    return <Navigate to={ROUTES.DASHBOARD.USERS} replace />;
  }

  if (!canViewAttachments) {
    return <Unauthorized />;
  }

  return <>{children}</>;
}
