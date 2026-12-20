import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";

export const useDeleteRole = () => {
  const queryClient = useQueryClient();
  const canDelete = usePermission(ACTIONS.ROLES_DELETE);

  return useMutation({
    mutationFn: ({ id, confirm = false }: { id: number; confirm?: boolean }) => {
      if (!canDelete) {
        return Promise.reject(new Error("ليس لديك صلاحية حذف الأدوار والصلاحيات."));
      }
      return roleApi.deleteRole(id, confirm);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};
