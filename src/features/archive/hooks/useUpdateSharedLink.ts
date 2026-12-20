import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { UpdateSharedLinkPayload } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useUpdateSharedLink = () => {
  const queryClient = useQueryClient();
  const canUpdateShare = usePermission(ACTIONS.SHARED_LINKS_UPDATE);

  return useMutation({
    mutationFn: ({
      shareUuid,
      payload,
    }: {
      shareUuid: string;
      payload: UpdateSharedLinkPayload;
    }) => {
      if (!canUpdateShare) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تعديل روابط المشاركة.")
        );
      }
      return archiveApi.updateSharedLink(shareUuid, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "shares"] });
    },
  });
};
