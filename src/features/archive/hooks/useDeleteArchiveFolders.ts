import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { DeleteArchiveFoldersPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useDeleteArchiveFolders = () => {
  const queryClient = useQueryClient();
  const canDeleteFolders = usePermission(ACTIONS.ARCHIVE_DELETE_FOLDERS);

  return useMutation({
    mutationFn: (payload: DeleteArchiveFoldersPayload) => {
      if (!canDeleteFolders) {
        return Promise.reject(
          new Error("ليس لديك صلاحية حذف مجلدات الأرشيف.")
        );
      }
      return archiveApi.deleteFolders(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "shares"] });
      queryClient.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
};
