import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { departmentApi } from "../api/departmentApi";
import type { UpdateDepartmentRequest } from "@/types";

export const useUpdateDepartment = () => {
  const queryClient = useQueryClient();
  const canUpdate = usePermission(ACTIONS.DEPARTMENTS_UPDATE);

  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: UpdateDepartmentRequest }) => {
      if (!canUpdate) {
        return Promise.reject(new Error("ليس لديك صلاحية تعديل الأقسام."));
      }
      return departmentApi.updateDepartment(id, data);
    },
    onSuccess: (_response, variables) => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["departments", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["departments", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
