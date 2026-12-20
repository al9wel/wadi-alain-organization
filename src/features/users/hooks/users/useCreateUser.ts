import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { userApi } from "../../api/userApi";

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  const canCreate = usePermission(ACTIONS.USERS_CREATE);
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);

  return useMutation({
    mutationFn: (data: FormData) => {
      if (!canCreate) {
        return Promise.reject(new Error("ليس لديك صلاحية إضافة المستخدمين."));
      }
      if (data.has("role_ids") && !canAssignRoles) {
        return Promise.reject(new Error("ليس لديك صلاحية إسناد الأدوار عند إنشاء المستخدم."));
      }
      return userApi.createUser(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["users", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
    },
  });
};
