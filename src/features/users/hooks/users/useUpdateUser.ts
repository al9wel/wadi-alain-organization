import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { userApi } from "../../api/userApi";

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  const canUpdate = usePermission(ACTIONS.USERS_UPDATE);

  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: FormData }) => {
      if (!canUpdate) {
        return Promise.reject(new Error("ليس لديك صلاحية تعديل بيانات المستخدمين."));
      }
      return userApi.updateUser(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
