import { useQuery } from "@tanstack/react-query";
import { useSecuritySettingsStore } from "@/app/store/security-settings.store";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { settingsApi } from "../api/settingsApi";

export const useSettings = (enabled = true) => {
  const canViewSettings = usePermission(ACTIONS.SETTINGS_VIEW);

  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const res = await settingsApi.getSettings();
      if (typeof res.data?.password_min_length === "number") {
        useSecuritySettingsStore
          .getState()
          .setPasswordMinLength(res.data.password_min_length);
      }
      return res;
    },
    enabled: enabled && canViewSettings,
    staleTime: 1000 * 60 * 5,
  });
};
