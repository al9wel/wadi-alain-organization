import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { ArchiveFolderFilterParams } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useArchiveFolders = (
  params?: ArchiveFolderFilterParams,
  enabled = true
) => {
  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);

  return useQuery({
    queryKey: ["archive", "folders", params ?? {}],
    queryFn: () => archiveApi.getFolders(params),
    enabled: enabled && canViewArchive,
    staleTime: 1000 * 60 * 2,
  });
};
