import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";
import type { RoleFilterParams } from "@/types";

export const useRoles = (params?: RoleFilterParams, enabled = true) => {
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);

  return useQuery({
    queryKey: ["roles", "list", params ?? {}],
    queryFn: () => roleApi.getRoles(params),
    enabled: enabled && canViewRoles,
  });
};
