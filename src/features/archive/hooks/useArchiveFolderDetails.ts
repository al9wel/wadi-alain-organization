import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { archiveApi } from "../api/archiveApi";

export const useArchiveFolderDetails = (
  folderId: number | string | null | undefined,
  enabled = true
) => {
  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);

  return useQuery({
    queryKey: ["archive", "folders", "detail", folderId],
    queryFn: () => archiveApi.getFolderById(folderId as number | string),
    enabled: enabled && canViewArchive && Boolean(folderId),
    staleTime: 1000 * 60 * 2,
    retry: false,
  });
};
