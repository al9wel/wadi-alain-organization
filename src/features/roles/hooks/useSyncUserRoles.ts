import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";
import type { SyncUserRolesRequest } from "@/types";

export const useSyncUserRoles = () => {
  const queryClient = useQueryClient();
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);

  return useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: number;
      payload: SyncUserRolesRequest;
    }) => {
      if (!canAssignRoles) {
        return Promise.reject(new Error("ليس لديك صلاحية تعديل أدوار المستخدمين."));
      }
      return roleApi.syncUserRoles(userId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
