import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { attachmentApi } from "../../api/attachmentApi";

export const useAttachment = (
  userId: number | string | null,
  attachmentId: number | string | null,
  enabled = false
) => {
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);

  return useQuery({
    queryKey: ["user-attachments", "detail", userId, attachmentId],
    queryFn: () =>
      attachmentApi.getAttachment(
        userId as number | string,
        attachmentId as number | string
      ),
    enabled: enabled && canViewAttachments && userId !== null && attachmentId !== null,
  });
};
