import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { departmentApi } from "../api/departmentApi";
import type { CreateDepartmentRequest } from "@/types";

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  const canCreate = usePermission(ACTIONS.DEPARTMENTS_CREATE);

  return useMutation({
    mutationFn: (data: CreateDepartmentRequest) => {
      if (!canCreate) {
        return Promise.reject(new Error("ليس لديك صلاحية إنشاء الأقسام."));
      }
      return departmentApi.createDepartment(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["departments", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["archive", "folders"] });
    },
  });
};
