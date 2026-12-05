import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { attachmentApi } from "../../api/attachmentApi";

export const useAttachments = (enabled = true) => {
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);

  return useQuery({
    queryKey: ["user-attachments"],
    queryFn: () => attachmentApi.getAttachments({ per_page: 100 }),
    enabled: enabled && canViewAttachments,
  });
};

export const useUserAttachments = (
  userId: number | string | null,
  enabled = true
) => {
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);

  return useQuery({
    queryKey: ["user-attachments", "user", userId],
    queryFn: () =>
      attachmentApi.getUserAttachments(userId as number | string, {
        per_page: 100,
      }),
    enabled:
      enabled && canViewAttachments && userId !== null && userId !== "",
  });
};
