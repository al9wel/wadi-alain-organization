import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { departmentApi } from "../api/departmentApi";

export const useDepartmentStats = (enabled = true) => {
  const canViewStats = usePermission(ACTIONS.DEPARTMENTS_VIEW_STATS);

  return useQuery({
    queryKey: ["departments", "stats"],
    queryFn: () => departmentApi.getDepartmentStats(),
    staleTime: 3 * 60 * 1000,
    enabled: enabled && canViewStats,
  });
};
