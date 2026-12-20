import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { CreateArchiveFolderPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useCreateArchiveFolder = () => {
  const queryClient = useQueryClient();
  const canCreateFolders = usePermission(ACTIONS.ARCHIVE_CREATE_FOLDERS);

  return useMutation({
    mutationFn: (payload: CreateArchiveFolderPayload) => {
      if (!canCreateFolders) {
        return Promise.reject(
          new Error("ليس لديك صلاحية إنشاء مجلدات الأرشيف.")
        );
      }
      return archiveApi.createFolder(payload);
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      await queryClient.invalidateQueries({
        queryKey: ["archive", "folders"],
        refetchType: "all",
      });
    },
  });
};
