import { Building2, FileText, Folder, Users } from "lucide-react";
import type { HomeOverviewStats } from "@/types";

interface HomeKpiCardsProps {
  stats: HomeOverviewStats;
}

export function HomeKpiCards({ stats }: HomeKpiCardsProps) {
  const cards = [
    {
      label: "الملفات المؤرشفة",
      value: stats.archived_files_count,
      sublabel: "إجمالي الملفات المرفوعة",
      icon: FileText,
      iconClass: "bg-secondary text-primary",
    },
    {
      label: "إجمالي المجلدات",
      value: stats.folders_count,
      sublabel: "مجلدات الأقسام والمجلدات العامة",
      icon: Folder,
      iconClass:
        "bg-amber-50 dark:bg-amber-950/40 text-[#8f6b24] dark:text-[#f5c62c]",
    },
    {
      label: "الأقسام النشطة",
      value: stats.active_departments_count,
      sublabel: "الأقسام المفعّلة في المؤسسة",
      icon: Building2,
      iconClass:
        "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400",
    },
    {
      label: "المستخدمون النشطون",
      value: stats.users_count,
      sublabel: "الحسابات الفعّالة حالياً",
      icon: Users,
      iconClass:
        "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400",
    },
  ];

  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      dir="rtl"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-3xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between gap-4 hover:border-primary/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs sm:text-sm font-extrabold text-muted-foreground">
                {card.label}
              </p>
              <div
                className={`size-11 rounded-2xl flex items-center justify-center shrink-0 ${card.iconClass}`}
              >
                <Icon className="size-5" />
              </div>
            </div>

            <div className="space-y-1 text-right">
              <p className="text-3xl font-black text-foreground tracking-tight">
                {card.value.toLocaleString("en-US")}
              </p>
              <p className="text-[11px] font-bold text-muted-foreground">
                {card.sublabel}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
