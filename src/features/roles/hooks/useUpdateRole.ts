import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";
import type { UpdateRoleRequest } from "@/types";

export const useUpdateRole = () => {
  const queryClient = useQueryClient();
  const canUpdate = usePermission(ACTIONS.ROLES_UPDATE);

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateRoleRequest }) => {
      if (!canUpdate) {
        return Promise.reject(new Error("ليس لديك صلاحية تعديل الأدوار والصلاحيات."));
      }
      return roleApi.updateRole(id, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
