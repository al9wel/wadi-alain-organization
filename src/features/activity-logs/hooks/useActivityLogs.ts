import { useQuery } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { activityLogApi } from "../api/activityLogApi";
import type { ActivityLogFilterParams, ActivityLogUiPeriod } from "@/types";

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const useActivityLogs = (period: ActivityLogUiPeriod = "all") => {
  const canViewLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  return useQuery({
    queryKey: ["activity-logs", period],
    enabled: canViewLogs,
    queryFn: () => {
      const params: ActivityLogFilterParams = { per_page: 100 };

      if (period === "today") {
        const today = getTodayDateString();
        params.period = "all";
        params.from_date = today;
        params.to_date = today;
      } else {
        params.period = period;
      }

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
