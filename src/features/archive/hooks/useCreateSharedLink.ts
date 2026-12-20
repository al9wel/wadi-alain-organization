import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { CreateSharedLinkPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useCreateSharedLink = () => {
  const queryClient = useQueryClient();
  const canCreateShare = usePermission(ACTIONS.SHARED_LINKS_CREATE);

  return useMutation({
    mutationFn: (payload: CreateSharedLinkPayload) => {
      if (!canCreateShare) {
        return Promise.reject(
          new Error("ليس لديك صلاحية إنشاء رابط مشاركة.")
        );
      }
      return archiveApi.createSharedLink(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "shares"] });
    },
  });
};
