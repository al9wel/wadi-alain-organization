import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";

export const useGroupedPermissions = (enabled = true) => {
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);

  return useQuery({
    queryKey: ["permissions", "grouped"],
    queryFn: () => roleApi.getGroupedPermissions(),
    staleTime: 10 * 60 * 1000,
    enabled: enabled && canViewRoles,
  });
};
