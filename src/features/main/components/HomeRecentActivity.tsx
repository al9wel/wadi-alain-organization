import { Link } from "react-router-dom";
import { ArrowLeft, History } from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import type { HomeRecentActivityItem } from "@/types";
import { cn } from "@/lib/utils";

interface HomeRecentActivityProps {
  activities: HomeRecentActivityItem[];
}

function getEventBadge(event?: string | null) {
  switch ((event ?? "").toLowerCase()) {
    case "created":
      return {
        label: "إنشاء",
        className:
          "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70",
      };
    case "archived":
      return {
        label: "أرشفة",
        className: "bg-secondary text-primary border-border",
      };
    case "updated":
      return {
        label: "تعديل",
        className:
          "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200/70",
      };
    case "deleted":
    case "force_deleted":
      return {
        label: "حذف",
        className:
          "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70",
      };
    case "restored":
      return {
        label: "استعادة",
        className:
          "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70",
      };
    default:
      return {
        label: event || "عملية",
        className: "bg-surface-alt text-muted-foreground border-border",
      };
  }
}

export function HomeRecentActivity({ activities }: HomeRecentActivityProps) {
  const canViewActivityLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  return (
    <div
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            آخر العمليات
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            أحدث ما تم تسجيله على النظام والأرشيف
          </p>
        </div>

        {canViewActivityLogs && (
          <Link
            to={ROUTES.DASHBOARD.ACTIVITY_LOGS}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline shrink-0"
          >
            <span>سجل النشاط الكامل</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        )}
      </div>

      {activities.length === 0 ? (
        <div className="py-10 flex flex-col items-center justify-center gap-2 text-center text-xs font-bold text-muted-foreground">
          <History className="size-6 opacity-60" />
          <span>لا توجد عمليات مسجّلة حتى الآن.</span>
        </div>
      ) : (
        <div className="divide-y divide-border/70">
          {activities.map((activity) => {
            const badge = getEventBadge(activity.event);
            return (
              <div
                key={activity.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-right"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0",
                      badge.className
                    )}
                  >
                    {badge.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm font-bold text-foreground leading-relaxed">
                      {activity.description}
                    </p>
                    {activity.causer?.name && (
                      <p className="text-[11px] font-semibold text-muted-foreground">
                        بواسطة {activity.causer.name}
                      </p>
                    )}
                  </div>
                </div>

                {activity.time_ago && (
                  <span className="text-[11px] font-bold text-muted-foreground shrink-0">
                    {activity.time_ago}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
