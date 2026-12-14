import { PieChart } from "lucide-react";
import type { HomeArchiveFilesStats } from "@/types";

interface HomeFilesDonutChartProps {
  filesStats: HomeArchiveFilesStats;
}

export function HomeFilesDonutChart({ filesStats }: HomeFilesDonutChartProps) {
  const total = filesStats.total_files || 0;
  const segments = [
    {
      label: "ملفات ومستندات",
      count: filesStats.files,
      color: "#020066",
    },
    {
      label: "صور",
      count: filesStats.images,
      color: "#cd9933",
    },
    {
      label: "ملفات أخرى",
      count: filesStats.other_files,
      color: "#6e6e86",
    },
  ];

  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const computedSegments = segments.map((seg, idx) => {
    const pct = total > 0 ? Math.round((seg.count / total) * 100) : 0;
    const strokeLength = total > 0 ? (seg.count / total) * circumference : 0;
    const prevSum = segments
      .slice(0, idx)
      .reduce((acc, prev) => acc + (total > 0 ? (prev.count / total) * circumference : 0), 0);

    return {
      ...seg,
      pct,
      strokeLength,
      dashOffset: -prevSum,
    };
  });

  return (
    <div
      className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs flex flex-col"
      dir="rtl"
    >
      {/* Top Strip matching Figma (139:12020) */}
      <div className="px-5 py-3 border-b border-border/70 flex items-center gap-2 text-xs font-extrabold text-muted-foreground">
        <PieChart className="size-4 text-primary" />
        <span>الملفات</span>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-1 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            توزيع الملفات في الأرشيف
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            مخطط بياني يوضح نسب أنواع الملفات المؤرشفة في النظام
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
          {/* SVG Donut */}
          <div className="relative size-48 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 200 200" className="size-full -rotate-90">
              <circle
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="22"
                className="text-surface-alt"
              />
              {total > 0 &&
                computedSegments.map((seg) =>
                  seg.count > 0 ? (
                    <circle
                      key={seg.label}
                      cx="100"
                      cy="100"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="22"
                      strokeDasharray={`${seg.strokeLength} ${circumference}`}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="butt"
                    />
                  ) : null
                )}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-foreground leading-none">
                {total.toLocaleString("en-US")}
              </span>
              <span className="text-xs font-bold text-muted-foreground mt-1">
                ملف
              </span>
            </div>
          </div>

          {/* Legend */}
          <div className="space-y-3.5 min-w-[175px]">
            {computedSegments.map((seg) => (
              <div
                key={seg.label}
                className="flex items-center justify-between gap-4 text-xs sm:text-sm font-bold"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="size-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: seg.color }}
                  />
                  <span className="text-foreground">{seg.label}</span>
                </div>
                <span className="text-muted-foreground font-extrabold">
                  {seg.pct}% ({seg.count})
                </span>
              </div>
            ))}
          </div>
        </div>

        <p className="pt-3 border-t border-border/60 text-xs font-bold text-muted-foreground text-right">
          إجمالي الملفات النشطة في الأرشيف الإلكتروني: {total} ملف
        </p>
      </div>
    </div>
  );
}
