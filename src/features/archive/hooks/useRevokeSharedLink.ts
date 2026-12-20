import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { archiveApi } from "../api/archiveApi";

export const useRevokeSharedLink = () => {
  const queryClient = useQueryClient();
  const canRevokeShare = usePermission(ACTIONS.SHARED_LINKS_REVOKE);

  return useMutation({
    mutationFn: (shareUuid: string) => {
      if (!canRevokeShare) {
        return Promise.reject(
          new Error("ليس لديك صلاحية إلغاء روابط المشاركة.")
        );
      }
      return archiveApi.revokeSharedLink(shareUuid);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "shares"] });
    },
  });
};
