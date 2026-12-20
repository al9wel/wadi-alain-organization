import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { activityLogApi } from "../api/activityLogApi";
import type { ActivityLogFilterParams, ActivityLogUiPeriod } from "@/types";

export const useActivityLogs = (
  period: ActivityLogUiPeriod = "all",
  page = 1,
  perPage = 10
) => {
  const canViewLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  return useQuery({
    queryKey: ["activity-logs", period, page, perPage],
    enabled: canViewLogs,
    staleTime: 0,
    queryFn: () => {
      const params: ActivityLogFilterParams = {
        period,
        page,
        per_page: perPage,
      };

      return activityLogApi.getActivityLogs(params);
    },
  });
};

export const useActivityLogDetails = (id: number | null, enabled = false) => {
  const canViewLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  return useQuery({
    queryKey: ["activity-logs", "detail", id],
    queryFn: () => activityLogApi.getActivityLogById(id as number),
    enabled: enabled && canViewLogs && id !== null,
  });
};

export const useSubjectActivityLogs = (
  module: string | null,
  subjectId: number | null,
  enabled = false
) => {
  const canViewLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  return useQuery({
    queryKey: ["activity-logs", "subject", module, subjectId],
    queryFn: () =>
      activityLogApi.getSubjectActivityLogs(module as string, subjectId as number),
    enabled: enabled && canViewLogs && Boolean(module) && subjectId !== null,
  });
};
