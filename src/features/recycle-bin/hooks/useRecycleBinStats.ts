import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { recycleBinApi } from "../api/recycleBinApi";

export const useRecycleBinStats = (departmentId?: number, enabled = true) => {
  const canView = usePermission(ACTIONS.RECYCLE_BIN_VIEW);

  return useQuery({
    queryKey: ["recycle-bin", "stats", departmentId],
    queryFn: () => recycleBinApi.getStats(departmentId),
    enabled: enabled && canView,
  });
};
