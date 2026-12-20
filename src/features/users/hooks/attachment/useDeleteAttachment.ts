import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { attachmentApi } from "../../api/attachmentApi";

export const useDeleteAttachment = () => {
  const queryClient = useQueryClient();
  const canDelete = usePermission(ACTIONS.USER_ATTACHMENTS_DELETE);

  return useMutation({
    mutationFn: ({
      userId,
      attachmentId,
    }: {
      userId: number | string;
      attachmentId: number | string;
    }) => {
      if (!canDelete) {
        return Promise.reject(new Error("ليس لديك صلاحية حذف مرفقات المستخدمين."));
      }
      return attachmentApi.deleteAttachment(userId, attachmentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["user-attachments"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
