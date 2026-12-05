import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";

export const useRole = (id: number | null, enabled = true) => {
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);

  return useQuery({
    queryKey: ["roles", "detail", id],
    queryFn: () => roleApi.getRoleById(id as number),
    enabled: enabled && canViewRoles && id !== null,
  });
};
