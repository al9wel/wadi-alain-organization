import { Link } from "react-router-dom";
import { ArrowLeft, Building2 } from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import type { HomeDepartmentStat } from "@/types";
import { cn } from "@/lib/utils";

interface HomeDepartmentsOverviewProps {
  departments: HomeDepartmentStat[];
}

export function HomeDepartmentsOverview({
  departments,
}: HomeDepartmentsOverviewProps) {
  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);

  return (
    <div
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col gap-4"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            الأقسام
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            حالة كل قسم ونشاطه وعدد ملفاته ومستخدميه
          </p>
        </div>

        {canViewDepartments && (
          <Link
            to={ROUTES.DASHBOARD.DEPARTMENTS}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline shrink-0"
          >
            <span>عرض كل الأقسام</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        )}
      </div>

      {departments.length === 0 ? (
        <div className="py-12 text-center text-xs font-bold text-muted-foreground">
          لا توجد أقسام مسجلة حالياً.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="rounded-2xl border border-border/80 bg-surface-alt/35 px-3.5 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="size-9 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                  <Building2 className="size-4.5" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-foreground truncate">
                  {dept.name}
                </span>
              </div>

              <div className="flex items-center gap-3 sm:gap-4 shrink-0 text-[11px] font-bold text-muted-foreground">
                <span className="hidden sm:inline">
                  {dept.users_count} مستخدم
                </span>
                <span>{dept.files_count} ملف</span>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full border text-[11px] font-bold",
                    dept.is_active
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70"
                      : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70"
                  )}
                >
                  {dept.is_active ? "نشط" : "موقوف"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
