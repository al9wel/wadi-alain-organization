import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";

export const useRoleStats = (enabled = true) => {
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);

  return useQuery({
    queryKey: ["roles", "stats"],
    queryFn: () => roleApi.getRoleStats(),
    staleTime: 3 * 60 * 1000,
    enabled: enabled && canViewRoles,
  });
};
