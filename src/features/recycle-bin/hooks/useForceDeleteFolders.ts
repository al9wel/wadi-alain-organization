import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { ForceDeleteFoldersPayload } from "@/types";
import { recycleBinApi } from "../api/recycleBinApi";

export const useForceDeleteFolders = () => {
  const queryClient = useQueryClient();
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);

  return useMutation({
    mutationFn: (payload: ForceDeleteFoldersPayload) => {
      if (!canForceDelete) {
        return Promise.reject(
          new Error("ليس لديك صلاحية الحذف النهائي من سلة المحذوفات.")
        );
      }
      return recycleBinApi.forceDeleteFolders(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
};
