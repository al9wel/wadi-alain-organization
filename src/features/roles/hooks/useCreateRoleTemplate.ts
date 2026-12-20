import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { roleApi } from "../api/roleApi";
import type { CreateRoleTemplateRequest } from "@/types";

export const useCreateRoleTemplate = () => {
  const queryClient = useQueryClient();
  const canCreate = usePermission(ACTIONS.ROLES_CREATE);

  return useMutation({
    mutationFn: (payload: CreateRoleTemplateRequest) => {
      if (!canCreate) {
        return Promise.reject(new Error("ليس لديك صلاحية إنشاء المسميات الوظيفية."));
      }
      return roleApi.createTemplate(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  });
};
