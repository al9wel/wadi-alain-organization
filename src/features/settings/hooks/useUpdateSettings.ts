import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSecuritySettingsStore } from "@/app/store/security-settings.store";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { settingsApi } from "../api/settingsApi";
import type { ApiResponse, SystemSettings, UpdateSystemSettingsPayload } from "@/types";

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();
  const canUpdateSettings = usePermission(ACTIONS.SETTINGS_UPDATE);

  return useMutation({
    mutationFn: (payload: UpdateSystemSettingsPayload) => {
      if (!canUpdateSettings) {
        return Promise.reject(
          new Error("ليس لديك صلاحية تعديل إعدادات النظام.")
        );
      }
      return settingsApi.updateSettings(payload);
    },
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      if (typeof response.data?.password_min_length === "number") {
        useSecuritySettingsStore
          .getState()
          .setPasswordMinLength(response.data.password_min_length);
      }
      if (response.data) {
        queryClient.setQueryData<ApiResponse<SystemSettings>>(
          ["settings"],
          response
        );
      }
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
};
