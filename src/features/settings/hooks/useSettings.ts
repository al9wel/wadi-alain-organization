import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { settingsApi } from "../api/settingsApi";

export const useSettings = (enabled = true) => {
  const canViewSettings = usePermission(ACTIONS.SETTINGS_VIEW);

  return useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.getSettings(),
    enabled: enabled && canViewSettings,
    staleTime: 1000 * 60 * 5,
  });
};
