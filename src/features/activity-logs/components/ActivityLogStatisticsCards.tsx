import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type {
  ActivityLogStats,
  ActivityLogUiPeriod,
  DailyActivityStat,
  WeeklyActivityStatistics,
} from "@/types";

interface ActivityLogStatisticsCardsProps {
  stats?: ActivityLogStats;
  weeklyStats?: WeeklyActivityStatistics;
  activeUsersCount?: number;
  period: ActivityLogUiPeriod;
  periodTotal?: number;
  fallbackTotal?: number;
  isPending?: boolean;
}

const DEFAULT_DAYS: DailyActivityStat[] = [
  { day: "السبت", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الأحد", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الاثنين", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الثلاثاء", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الأربعاء", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الخميس", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
  { day: "الجمعة", date: "", created: 0, updated: 0, deleted: 0, activated: 0, deactivated: 0, total: 0 },
];

const PERIOD_BADGE_LABELS: Record<ActivityLogUiPeriod, string> = {
  all: "كل الأوقات",
  today: "اليوم",
  week: "آخر 7 أيام",
  month: "آخر 30 يوماً",
};

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatShortDate(dateStr?: string): string {
  if (!dateStr || dateStr.length < 10) return "";
  return `${dateStr.slice(5, 7)}/${dateStr.slice(8, 10)}`;
}

function buildAxisTicks(maxVal: number, fallbackTop: number): number[] {
  const safeMax = maxVal > 0 ? Math.ceil(maxVal / 4) * 4 : fallbackTop;
  return [
    safeMax,
    Math.round((safeMax * 3) / 4),
    Math.round((safeMax * 2) / 4),
    Math.round(safeMax / 4),
    0,
  ];
}

function buildSmoothAreaPaths(values: number[], width = 240, height = 116) {
  const max = Math.max(...values, 1);
  const topPad = 10;
  const bottomPad = 6;
  const usableHeight = height - topPad - bottomPad;
  const count = values.length;

  if (count === 0) {
    return { linePath: "", areaPath: "" };
  }

  // In RTL flex order, index 0 (السبت) is rightmost and index n-1 (الجمعة) is leftmost.
  // Align each point with the horizontal center of its matching label column.
  const points = values.map((v, idx) => {
    const x = Math.round((width - ((idx + 0.5) / count) * width) * 10) / 10;
    const y =
      Math.round((topPad + usableHeight - (v / max) * usableHeight) * 10) / 10;
    return { x, y };
  });

  // Sort left-to-right only for smooth SVG bezier generation, preserving exact (x, y) pairs.
  const ordered = [...points].sort((a, b) => a.x - b.x);

  let linePath = `M ${ordered[0].x} ${ordered[0].y}`;
  for (let i = 0; i < ordered.length - 1; i++) {
    const curr = ordered[i];
    const next = ordered[i + 1];
    const midX = Math.round(((curr.x + next.x) / 2) * 10) / 10;
    linePath += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }

  const areaPath = `${linePath} L ${ordered[ordered.length - 1].x} ${height} L ${ordered[0].x} ${height} Z`;
  return { linePath, areaPath };
}

export function ActivityLogStatisticsCards({
  stats,
  weeklyStats,
  activeUsersCount = 0,
  period,
  periodTotal,
  fallbackTotal = 0,
  isPending = false,
}: ActivityLogStatisticsCardsProps) {
  const displayDays =
    weeklyStats?.days && weeklyStats.days.length > 0
      ? weeklyStats.days
      : DEFAULT_DAYS;
  const todayStr = getTodayDateString();

  // Sync Card 1 KPI directly with selected period
  const displayTotal =
    period === "today"
      ? (stats?.today_logs ?? periodTotal ?? fallbackTotal)
      : period === "all"
        ? (stats?.total_logs ?? periodTotal ?? fallbackTotal)
        : (periodTotal ?? stats?.total_logs ?? fallbackTotal);

  const todayLogs = stats?.today_logs ?? 0;

  // Daily totals for Card 1 (Bar Chart)
  const dailyTotals = displayDays.map((d) => d.total);
  const maxDailyTotal = Math.max(...dailyTotals, 0);
  const peakDayIndex =
    maxDailyTotal > 0 ? dailyTotals.findIndex((v) => v === maxDailyTotal) : -1;
  const totalTicks = buildAxisTicks(maxDailyTotal, 20);

  // Real mutation counts for Card 2 (Navy Area Chart) — no fabricated numbers
  const mutationCounts = displayDays.map(
    (d) => d.created + d.updated + d.activated + d.deactivated
  );
  const card2Max = Math.max(...mutationCounts, 0);
  const card2Ticks = buildAxisTicks(card2Max, 20);
  const navyPaths = buildSmoothAreaPaths(mutationCounts);

  // Daily events trend for Card 3 (Gold Area Chart)
  const card3Max = Math.max(...dailyTotals, 0);
  const card3Ticks = buildAxisTicks(card3Max, 20);
  const goldPaths = buildSmoothAreaPaths(dailyTotals);

  return (
    <section className="space-y-4" dir="rtl">
      <div className="flex items-center justify-between">
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
          نظرة عامة
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: إجمالي العمليات (Bar Chart) */}
        <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 text-right">
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                إجمالي العمليات
              </p>
              {isPending ? (
                <Skeleton className="h-9 w-20 rounded-xl" />
              ) : (
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {displayTotal.toLocaleString("en-US")}
                </p>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--feedback-success-bg)] text-[var(--feedback-success-fg)] px-3 py-1 text-[11px] font-bold shrink-0">
              {PERIOD_BADGE_LABELS[period]}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-stretch gap-3 h-[120px]">
              {/* Y Axis on right (first child in RTL) */}
              <div className="flex flex-col justify-between text-[11px] font-bold text-muted-foreground w-7 text-center shrink-0 select-none">
                {totalTicks.map((tick, idx) => (
                  <span key={idx}>{tick}</span>
                ))}
              </div>

              {/* Plot Area */}
              <div className="relative flex-1 flex items-end justify-between px-1 pt-3 gap-1">
                {/* Subtle Grid Lines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div key={line} className="w-full h-px bg-border/70" />
                  ))}
                </div>

                {displayDays.map((dayItem, idx) => {
                  const topTick = totalTicks[0] || 1;
                  const heightPercent =
                    dayItem.total > 0
                      ? Math.max(14, Math.min(100, Math.round((dayItem.total / topTick) * 100)))
                      : 6;
                  const isToday = dayItem.date === todayStr;
                  const isPeak = idx === peakDayIndex && dayItem.total > 0;
                  const isEmphasized =
                    period === "today"
                      ? isToday && dayItem.total > 0
                      : (isToday && dayItem.total > 0) || isPeak;
                  const barColor =
                    dayItem.total <= 0
                      ? "bg-[#e2e2ea] dark:bg-muted/60"
                      : isEmphasized
                        ? "bg-primary shadow-xs"
                        : period === "today"
                          ? "bg-primary/25 hover:bg-primary/50"
                          : "bg-primary/55 hover:bg-primary/80";

                  return (
                    <div
                      key={`${dayItem.date || dayItem.day}-${idx}`}
                      className="relative z-10 flex flex-col items-center justify-end h-full flex-1"
                      title={`${dayItem.day}${dayItem.date ? ` (${dayItem.date})` : ""}: ${dayItem.total} عملية`}
                    >
                      <div
                        style={{ height: `${heightPercent}%` }}
                        className={cn(
                          "w-full max-w-[26px] rounded-t-lg transition-all duration-300",
                          barColor
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* X Axis Labels (all 7 days + short date) */}
            <div className="flex items-start justify-between pr-10 pl-1 gap-1 text-[10px] font-bold text-muted-foreground">
              {displayDays.map((d, idx) => {
                const isToday = d.date === todayStr;
                return (
                  <div
                    key={`${d.date || d.day}-${idx}`}
                    className={cn(
                      "flex-1 text-center truncate leading-tight",
                      isToday && "text-primary font-extrabold"
                    )}
                    title={d.date ? `${d.day} ${d.date}` : d.day}
                  >
                    <div className="truncate">{d.day}</div>
                    {d.date && (
                      <div className="text-[9px] opacity-75 font-medium">
                        {formatShortDate(d.date)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2: المستخدمون النشطون (Navy Area Chart — real mutations) */}
        <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 text-right">
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                المستخدمون النشطون
              </p>
              {isPending ? (
                <Skeleton className="h-9 w-14 rounded-xl" />
              ) : (
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {activeUsersCount.toLocaleString("en-US")}
                </p>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--feedback-success-bg)] text-[var(--feedback-success-fg)] px-3 py-1 text-[11px] font-bold shrink-0">
              تغييرات الأسبوع
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-stretch gap-3 h-[120px]">
              <div className="flex flex-col justify-between text-[11px] font-bold text-muted-foreground w-7 text-center shrink-0 select-none">
                {card2Ticks.map((tick, idx) => (
                  <span key={idx}>{tick}</span>
                ))}
              </div>

              <div className="relative flex-1 overflow-hidden">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div key={line} className="w-full h-px bg-border/70" />
                  ))}
                </div>

                <svg
                  viewBox="0 0 240 116"
                  preserveAspectRatio="none"
                  className="relative z-10 w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="activityNavyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.24" />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {navyPaths.areaPath && (
                    <path d={navyPaths.areaPath} fill="url(#activityNavyFill)" />
                  )}
                  {navyPaths.linePath && (
                    <path
                      d={navyPaths.linePath}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </div>
            </div>

            <div className="flex items-start justify-between pr-10 pl-1 gap-1 text-[10px] font-bold text-muted-foreground">
              {displayDays.map((d, idx) => {
                const isToday = d.date === todayStr;
                return (
                  <div
                    key={`${d.date || d.day}-${idx}`}
                    className={cn(
                      "flex-1 text-center truncate leading-tight",
                      isToday && "text-primary font-extrabold"
                    )}
                    title={d.date ? `${d.day} ${d.date}` : d.day}
                  >
                    <div className="truncate">{d.day}</div>
                    {d.date && (
                      <div className="text-[9px] opacity-75 font-medium">
                        {formatShortDate(d.date)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 3: العمليات اليوم (Gold Area Chart) */}
        <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 text-right">
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                العمليات اليوم
              </p>
              {isPending ? (
                <Skeleton className="h-9 w-16 rounded-xl" />
              ) : (
                <p className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {todayLogs.toLocaleString("en-US")}
                </p>
              )}
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--feedback-success-bg)] text-[var(--feedback-success-fg)] px-3 py-1 text-[11px] font-bold shrink-0">
              {period === "today" ? "اليوم" : "الأسبوع الحالي"}
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-stretch gap-3 h-[120px]">
              <div className="flex flex-col justify-between text-[11px] font-bold text-muted-foreground w-7 text-center shrink-0 select-none">
                {card3Ticks.map((tick, idx) => (
                  <span key={idx}>{tick}</span>
                ))}
              </div>

              <div className="relative flex-1 overflow-hidden">
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <div key={line} className="w-full h-px bg-border/70" />
                  ))}
                </div>

                <svg
                  viewBox="0 0 240 116"
                  preserveAspectRatio="none"
                  className="relative z-10 w-full h-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="activityGoldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#cd9933" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#cd9933" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>
                  {goldPaths.areaPath && (
                    <path d={goldPaths.areaPath} fill="url(#activityGoldFill)" />
                  )}
                  {goldPaths.linePath && (
                    <path
                      d={goldPaths.linePath}
                      fill="none"
                      stroke="#cd9933"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  )}
                </svg>
              </div>
            </div>

            <div className="flex items-start justify-between pr-10 pl-1 gap-1 text-[10px] font-bold text-muted-foreground">
              {displayDays.map((d, idx) => {
                const isToday = d.date === todayStr;
                return (
                  <div
                    key={`${d.date || d.day}-${idx}`}
                    className={cn(
                      "flex-1 text-center truncate leading-tight",
                      isToday && "text-primary font-extrabold"
                    )}
                    title={d.date ? `${d.day} ${d.date}` : d.day}
                  >
                    <div className="truncate">{d.day}</div>
                    {d.date && (
                      <div className="text-[9px] opacity-75 font-medium">
                        {formatShortDate(d.date)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
