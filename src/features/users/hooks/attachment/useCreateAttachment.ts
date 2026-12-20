import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { attachmentApi } from "../../api/attachmentApi";

export const useCreateAttachment = () => {
  const queryClient = useQueryClient();
  const canCreate = usePermission(ACTIONS.USER_ATTACHMENTS_CREATE);

  return useMutation({
    mutationFn: ({ userId, data }: { userId: number | string; data: FormData }) => {
      if (!canCreate) {
        return Promise.reject(new Error("ليس لديك صلاحية إضافة مرفقات المستخدمين."));
      }
      return attachmentApi.createAttachment(userId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["user-attachments"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
