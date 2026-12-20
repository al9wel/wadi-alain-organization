import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { MoveArchiveFilesPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useMoveArchiveFiles = () => {
  const queryClient = useQueryClient();
  const canUpdateFiles = usePermission(ACTIONS.ARCHIVE_UPDATE_FILES);

  return useMutation({
    mutationFn: (payload: MoveArchiveFilesPayload) => {
      if (!canUpdateFiles) {
        return Promise.reject(
          new Error("ليس لديك صلاحية نقل ملفات الأرشيف.")
        );
      }
      return archiveApi.moveFiles(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
