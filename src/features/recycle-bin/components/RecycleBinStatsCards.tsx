import { FileText, Folder, HardDrive, Trash2 } from "lucide-react";
import type { RecycleBinStats } from "@/types";

interface RecycleBinStatsCardsProps {
  stats?: RecycleBinStats;
  isPending?: boolean;
}

export function RecycleBinStatsCards({
  stats,
  isPending = false,
}: RecycleBinStatsCardsProps) {
  const cards = [
    {
      label: "إجمالي المحذوفات",
      value: stats?.total_deleted_count ?? 0,
      icon: Trash2,
      iconBg: "bg-secondary text-primary",
    },
    {
      label: "المجلدات المحذوفة",
      value: stats?.deleted_folders_count ?? 0,
      icon: Folder,
      iconBg:
        "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
    },
    {
      label: "الملفات المحذوفة",
      value: stats?.deleted_files_count ?? 0,
      icon: FileText,
      iconBg: "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400",
    },
    {
      label: "مساحة قابلة للتفريغ",
      value: stats?.reclaimable_size_human ?? "0 B",
      icon: HardDrive,
      iconBg:
        "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
      isLtr: true,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-3xl border border-border bg-card p-5 flex items-center justify-between gap-4 shadow-xs"
          >
            <div className="space-y-1 text-right min-w-0">
              <p className="text-xs font-bold text-muted-foreground truncate">
                {card.label}
              </p>
              {isPending ? (
                <div className="h-7 w-16 rounded-lg bg-muted animate-pulse" />
              ) : (
                <p
                  dir={card.isLtr ? "ltr" : undefined}
                  className="text-2xl font-black text-foreground tracking-tight text-right"
                >
                  {card.value}
                </p>
              )}
            </div>
            <div
              className={`size-12 rounded-2xl flex items-center justify-center shrink-0 ${card.iconBg}`}
            >
              <Icon className="size-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
