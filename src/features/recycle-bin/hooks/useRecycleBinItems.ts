import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { RecycleBinFilterParams } from "@/types";
import { recycleBinApi } from "../api/recycleBinApi";

export const useRecycleBinItems = (
  params?: RecycleBinFilterParams,
  enabled = true
) => {
  const canView = usePermission(ACTIONS.RECYCLE_BIN_VIEW);

  return useQuery({
    queryKey: ["recycle-bin", "items", params],
    queryFn: () => recycleBinApi.getItems(params),
    enabled: enabled && canView,
  });
};
