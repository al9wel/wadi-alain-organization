import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { userApi } from "../../api/userApi";
import type {
  BackendUser,
  PaginatedResponse,
  UpdateUserDepartmentStatusRequest,
} from "@/types";

export const useUpdateUserDepartmentStatus = () => {
  const queryClient = useQueryClient();
  const canActivate = usePermission(ACTIONS.USERS_ACTIVATE);
  const canDeactivate = usePermission(ACTIONS.USERS_DEACTIVATE);

  return useMutation({
    mutationFn: (payload: UpdateUserDepartmentStatusRequest) => {
      if (payload.active && !canActivate) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تفعيل عضوية المستخدم في القسم.")
        );
      }
      if (!payload.active && !canDeactivate) {
        return Promise.reject(
          new Error("ليس لديك صلاحية إيقاف عضوية المستخدم في القسم.")
        );
      }
      return userApi.updateUserDepartmentStatus(payload);
    },
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ["users"] });

      const previousQueries = queryClient.getQueriesData<
        PaginatedResponse<BackendUser>
      >({
        queryKey: ["users"],
      });

      queryClient.setQueriesData<PaginatedResponse<BackendUser>>(
        { queryKey: ["users"] },
        (old) => {
          if (!old || !Array.isArray(old.data)) return old;
          return {
            ...old,
            data: old.data.map((u) => {
              if (Number(u.id) !== Number(payload.user_id)) return u;
              return {
                ...u,
                departments: (u.departments ?? []).map((dept) =>
                  Number(dept.id) === Number(payload.department_id)
                    ? { ...dept, user_is_active: payload.active }
                    : dept
                ),
              };
            }),
          };
        }
      );

      return { previousQueries };
    },
    onError: (_error, _payload, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
    },
    onSuccess: (response, payload) => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.setQueriesData<PaginatedResponse<BackendUser>>(
        { queryKey: ["users"] },
        (old) => {
          if (!old || !Array.isArray(old.data)) return old;
          return {
            ...old,
            data: old.data.map((u) => {
              if (Number(u.id) !== Number(payload.user_id)) return u;
              if (response.data) return response.data;
              return {
                ...u,
                departments: (u.departments ?? []).map((dept) =>
                  Number(dept.id) === Number(payload.department_id)
                    ? { ...dept, user_is_active: payload.active }
                    : dept
                ),
              };
            }),
          };
        }
      );

      queryClient.invalidateQueries({
        queryKey: ["users"],
        refetchType: "inactive",
      });
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
};
