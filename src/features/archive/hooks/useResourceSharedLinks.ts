import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { useHasAnyPermission } from "@/hooks/usePermission";
import type { SharedLinksFilterParams } from "@/types";
import { archiveApi } from "../api/archiveApi";

export const useResourceSharedLinks = (
  params: SharedLinksFilterParams,
  enabled = true
) => {
  const canListShares = useHasAnyPermission([
    ACTIONS.SHARED_LINKS_VIEW,
    ACTIONS.SHARED_LINKS_UPDATE,
    ACTIONS.SHARED_LINKS_REVOKE,
  ]);

  return useQuery({
    queryKey: ["archive", "shares", params],
    queryFn: () => archiveApi.getSharedLinks(params),
    enabled: enabled && canListShares,
  });
};
