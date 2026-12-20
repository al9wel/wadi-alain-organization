import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";
import type { AssignCustomPermissionsRequest } from "@/types";

export const useAssignCustomPermissions = () => {
  const queryClient = useQueryClient();
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);

  return useMutation({
    mutationFn: (payload: AssignCustomPermissionsRequest) => {
      if (!canAssignRoles) {
        return Promise.reject(new Error("ليس لديك صلاحية تخصيص صلاحيات المستخدمين."));
      }
      return roleApi.assignCustomPermissions(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
