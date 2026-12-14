import { BarChart3, TrendingUp } from "lucide-react";
import type { HomeActivityWeeklyStats } from "@/types";

interface HomeWeeklyActivityChartProps {
  weeklyStats: HomeActivityWeeklyStats;
}

export function HomeWeeklyActivityChart({
  weeklyStats,
}: HomeWeeklyActivityChartProps) {
  const days = weeklyStats.days ?? [];
  const maxVal = Math.max(1, ...days.map((d) => d.total));

  return (
    <div
      className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs flex flex-col"
      dir="rtl"
    >
      {/* Top Strip matching Figma (139:11963) */}
      <div className="px-5 py-3 border-b border-border/70 flex items-center gap-2 text-xs font-extrabold text-muted-foreground">
        <BarChart3 className="size-4 text-primary" />
        <span>عمليات النظام</span>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-1 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            النشاط الأسبوعي للنظام
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            مخطط بياني يوضح عدد العمليات اليومية خلال الأسبوع الحالي
          </p>
        </div>

        {/* 7-Day Bar Chart */}
        {days.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-muted-foreground">
            لا توجد عمليات مسجّلة خلال هذا الأسبوع.
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2 items-end h-48 pt-6 pb-1">
            {days.map((day) => {
              const heightPct =
                day.total > 0 ? Math.max(10, Math.round((day.total / maxVal) * 100)) : 4;

              return (
                <div
                  key={day.date}
                  className="flex flex-col items-center justify-end gap-2 h-full group"
                  title={`${day.day} (${day.date}): ${day.total} عملية`}
                >
                  <span className="text-[11px] font-extrabold text-foreground">
                    {day.total}
                  </span>
                  <div className="w-full max-w-[38px] flex-1 flex items-end justify-center">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={
                        day.total > 0
                          ? "w-full rounded-t-xl bg-primary/90 group-hover:bg-[#cd9933] transition-colors"
                          : "w-full rounded-t-lg bg-muted/60"
                      }
                    />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-bold text-muted-foreground truncate max-w-full">
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <TrendingUp className="size-3.5 text-[#cd9933]" />
            <span>إجمالي الأسبوع: {weeklyStats.week_total} عملية</span>
          </span>
          {weeklyStats.week_start && weeklyStats.week_end && (
            <span className="text-[11px] text-muted-foreground" dir="ltr">
              {weeklyStats.week_start} → {weeklyStats.week_end}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
