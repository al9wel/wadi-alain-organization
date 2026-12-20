import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { UpdateArchiveFolderPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useUpdateArchiveFolder = () => {
  const queryClient = useQueryClient();
  const canUpdateFolders = usePermission(ACTIONS.ARCHIVE_UPDATE_FOLDERS);

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number | string;
      payload: UpdateArchiveFolderPayload;
    }) => {
      if (!canUpdateFolders) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تعديل مجلدات الأرشيف.")
        );
      }
      return archiveApi.updateFolder(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
