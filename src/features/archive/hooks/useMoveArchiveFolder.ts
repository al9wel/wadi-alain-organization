import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { MoveArchiveFolderPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useMoveArchiveFolder = () => {
  const queryClient = useQueryClient();
  const canUpdateFolders = usePermission(ACTIONS.ARCHIVE_UPDATE_FOLDERS);

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number | string;
      payload: MoveArchiveFolderPayload;
    }) => {
      if (!canUpdateFolders) {
        return Promise.reject(
          new Error("ليس لديك صلاحية نقل مجلدات الأرشيف.")
        );
      }
      return archiveApi.moveFolder(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
