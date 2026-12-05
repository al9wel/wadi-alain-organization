import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { userApi } from "../../api/userApi";

export const useUserStats = (enabled = true) => {
  const canViewStats = usePermission(ACTIONS.USERS_VIEW_STATS);

  return useQuery({
    queryKey: ["users", "stats"],
    queryFn: () => userApi.getUserStats(),
    staleTime: 3 * 60 * 1000,
    enabled: enabled && canViewStats,
  });
};
