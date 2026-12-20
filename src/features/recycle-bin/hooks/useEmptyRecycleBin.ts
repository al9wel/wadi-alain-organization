import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { recycleBinApi } from "../api/recycleBinApi";

export const useEmptyRecycleBin = () => {
  const queryClient = useQueryClient();
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);

  return useMutation({
    mutationFn: () => {
      if (!canForceDelete) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تفريغ سلة المحذوفات.")
        );
      }
      return recycleBinApi.empty();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["recycle-bin"] });
    },
  });
};
