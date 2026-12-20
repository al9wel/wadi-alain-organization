import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { RestoreFoldersPayload } from "@/types";
import { recycleBinApi } from "../api/recycleBinApi";

export const useRestoreFolders = () => {
  const queryClient = useQueryClient();
  const canRestore = usePermission(ACTIONS.RECYCLE_BIN_RESTORE);

  return useMutation({
    mutationFn: (payload: RestoreFoldersPayload) => {
      if (!canRestore) {
        return Promise.reject(
          new Error("ليس لديك صلاحية استعادة المجلدات من سلة المحذوفات.")
        );
      }
      return recycleBinApi.restoreFolders(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["recycle-bin"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
