import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { archiveApi } from "../api/archiveApi";

export function useSearchArchive(search: string) {
  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);
  const trimmed = search.trim();

  return useQuery({
    queryKey: ["archive", "search", trimmed],
    enabled: canViewArchive && trimmed.length > 0,
    staleTime: 30_000,
    queryFn: async () => {
      const [foldersRes, filesRes] = await Promise.all([
        archiveApi.getFolders({ search: trimmed, per_page: 5 }),
        archiveApi.getFiles({ search: trimmed, per_page: 5 }),
      ]);

      return {
        folders: foldersRes.data ?? [],
        files: filesRes.data ?? [],
      };
    },
  });
}
