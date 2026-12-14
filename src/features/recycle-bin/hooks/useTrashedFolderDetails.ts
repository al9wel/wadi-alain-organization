import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { recycleBinApi } from "../api/recycleBinApi";

export const useTrashedFolderDetails = (
  folderId: number | string | null | undefined,
  enabled = true
) => {
  const canView = usePermission(ACTIONS.RECYCLE_BIN_VIEW);

  return useQuery({
    queryKey: ["recycle-bin", "folder", folderId],
    queryFn: () =>
      recycleBinApi.getTrashedFolderById(folderId as number | string),
    enabled: enabled && canView && Boolean(folderId),
  });
};
