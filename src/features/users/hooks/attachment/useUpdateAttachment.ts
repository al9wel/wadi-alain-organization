import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { attachmentApi } from "../../api/attachmentApi";

export const useUpdateAttachment = () => {
  const queryClient = useQueryClient();
  const canUpdate = usePermission(ACTIONS.USER_ATTACHMENTS_UPDATE);

  return useMutation({
    mutationFn: ({
      userId,
      attachmentId,
      data,
    }: {
      userId: number | string;
      attachmentId: number | string;
      data: FormData;
    }) => {
      if (!canUpdate) {
        return Promise.reject(new Error("ليس لديك صلاحية تعديل مرفقات المستخدمين."));
      }
      return attachmentApi.updateAttachment(userId, attachmentId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["user-attachments"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
