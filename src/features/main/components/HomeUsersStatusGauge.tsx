import { Activity, TrendingUp } from "lucide-react";
import type { HomeUsersComparing } from "@/types";

interface HomeUsersStatusGaugeProps {
  usersComparing: HomeUsersComparing;
}

export function HomeUsersStatusGauge({
  usersComparing,
}: HomeUsersStatusGaugeProps) {
  const active = usersComparing.active_users;
  const inactive = usersComparing.inactive_users;
  const total = active + inactive;
  const activePct = total > 0 ? Math.round((active / total) * 100) : 0;

  // Semi-circle arc (radius 80, half circumference = PI * 80)
  const radius = 80;
  const halfCircumference = Math.PI * radius;
  const activeArcLength =
    total > 0 ? (active / total) * halfCircumference : 0;

  return (
    <div
      className="rounded-3xl border border-border bg-card overflow-hidden shadow-xs flex flex-col"
      dir="rtl"
    >
      {/* Top Strip matching Figma (139:12058) */}
      <div className="px-5 py-3 border-b border-border/70 flex items-center gap-2 text-xs font-extrabold text-muted-foreground">
        <Activity className="size-4 text-primary" />
        <span>مخطط شعاعي</span>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            حالة المستخدمين
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            الحسابات النشطة مقابل الموقوفة
          </p>
        </div>

        {/* Semi-circle Radial Gauge matching Figma (139:12065) */}
        <div className="relative mx-auto w-60 h-36 flex items-end justify-center">
          <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke="currentColor"
              strokeWidth="18"
              strokeLinecap="round"
              className="text-[#cd9933]/35"
            />
            {active > 0 && (
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#020066"
                strokeWidth="18"
                strokeLinecap="round"
                strokeDasharray={`${activeArcLength} ${halfCircumference}`}
              />
            )}
          </svg>

          <div className="absolute bottom-2 inset-x-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black text-foreground leading-none">
              {total.toLocaleString("en-US")}
            </span>
            <span className="text-xs font-bold text-muted-foreground mt-1">
              مستخدماً
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 text-xs font-bold">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <span className="size-2.5 rounded-full bg-primary" />
            <span>نشط · {active}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-full bg-[#cd9933]/60" />
            <span>موقوف · {inactive}</span>
          </span>
        </div>

        <div className="pt-3 border-t border-border/60 space-y-0.5 text-right">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
            <TrendingUp className="size-3.5 text-[#cd9933]" />
            <span>{activePct}% من الحسابات نشطة</span>
          </p>
          <p className="text-[11px] font-bold text-muted-foreground">
            من إجمالي {total} مستخدماً مسجلاً في النظام
          </p>
        </div>
      </div>
    </div>
  );
}
