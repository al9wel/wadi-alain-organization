import { useQuery } from "@tanstack/react-query";
import { settingsApi } from "../api/settingsApi";

export const BACKUPS_QUERY_KEY = ["settings", "backups"] as const;

export const useBackups = (enabled: boolean) =>
  useQuery({
    queryKey: BACKUPS_QUERY_KEY,
    queryFn: settingsApi.getBackups,
    enabled,
  });
