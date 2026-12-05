import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { activityLogApi } from "../api/activityLogApi";

export const useActivityLogStats = (module?: string) => {
  const canViewStats = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW_STATS);

  return useQuery({
    queryKey: ["activity-logs", "stats", module],
    queryFn: () => activityLogApi.getActivityLogStats(module),
    staleTime: 2 * 60 * 1000,
    enabled: canViewStats,
  });
};

export const useWeeklyActivityLogStats = (params?: {
  module?: string;
  date?: string;
  week_offset?: number;
}) => {
  const canViewStats = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW_STATS);

  return useQuery({
    queryKey: ["activity-logs", "weekly-stats", params],
    queryFn: () => activityLogApi.getWeeklyActivityLogStats(params),
    staleTime: 2 * 60 * 1000,
    enabled: canViewStats,
  });
};
