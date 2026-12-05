import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { departmentApi } from "../api/departmentApi";

export const useDepartments = (enabled = true) => {
  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);

  return useQuery({
    queryKey: ["departments"],
    queryFn: () => departmentApi.getDepartmentsWithUsers(),
    enabled: enabled && canViewDepartments,
  });
};
