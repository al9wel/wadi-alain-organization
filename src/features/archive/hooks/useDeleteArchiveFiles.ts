import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { DeleteArchiveFilesPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useDeleteArchiveFiles = () => {
  const queryClient = useQueryClient();
  const canDeleteFiles = usePermission(ACTIONS.ARCHIVE_DELETE_FILES);

  return useMutation({
    mutationFn: (payload: DeleteArchiveFilesPayload) => {
      if (!canDeleteFiles) {
        return Promise.reject(
          new Error("ليس لديك صلاحية حذف ملفات الأرشيف.")
        );
      }
      return archiveApi.deleteFiles(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "shares"] });
      queryClient.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
};
