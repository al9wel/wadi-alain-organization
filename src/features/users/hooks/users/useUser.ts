import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { userApi } from "../../api/userApi";

export const useUser = (id: number | string | null, enabled = true) => {
  const canViewUsers = usePermission(ACTIONS.USERS_VIEW);

  return useQuery({
    queryKey: ["users", "detail", id],
    queryFn: () => userApi.getUserById(id as number | string),
    enabled: enabled && canViewUsers && id !== null && id !== "",
  });
};
