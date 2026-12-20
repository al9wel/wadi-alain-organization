import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { UpdateArchiveFilePayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useUpdateArchiveFile = () => {
  const queryClient = useQueryClient();
  const canUpdateFiles = usePermission(ACTIONS.ARCHIVE_UPDATE_FILES);

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number | string;
      payload: UpdateArchiveFilePayload;
    }) => {
      if (!canUpdateFiles) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تعديل ملفات الأرشيف.")
        );
      }
      return archiveApi.updateFile(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
