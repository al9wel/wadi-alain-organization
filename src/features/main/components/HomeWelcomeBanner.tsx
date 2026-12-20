import { Calendar, ShieldCheck } from "lucide-react";
import { ArchiveSearchInput } from "@/features/archive/components/ArchiveSearchInput";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";

export function HomeWelcomeBanner() {
  const { user } = useAuth();
  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);

  const todayFormatted = new Date().toLocaleDateString("ar-YE", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  return (
    <div
      className="relative rounded-3xl bg-gradient-to-l from-[#020066] via-[#0c1180] to-[#1a2299] text-white dark:from-[#d4a30e] dark:via-[#f2be1a] dark:to-[#f5c62c] dark:text-[#141416] p-6 sm:p-7 shadow-sm"
      dir="rtl"
    >
      {/* Decorative Concentric Circles clipped cleanly without clipping the search dropdown */}
      <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
        <div className="absolute -left-24 -top-24 size-72 rounded-full border border-white/10 bg-white/[0.03] dark:border-[#141416]/12 dark:bg-[#141416]/[0.05]" />
        <div className="absolute -left-40 -top-40 size-[420px] rounded-full border border-white/10 dark:border-[#141416]/10" />
        <div className="absolute -left-56 -top-56 size-[560px] rounded-full border border-white/[0.06] dark:border-[#141416]/[0.07]" />
      </div>

      <div className="relative z-10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="space-y-1.5 text-right">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              مرحباً {user?.name || "بك"}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 dark:text-[#141416]/80 font-medium">
              نتمنى لك يوماً سعيداً.. هذه نظرة شاملة على الأرشيف والأقسام والفريق
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/12 border border-white/15 text-xs font-bold text-white dark:bg-[#141416]/12 dark:border-[#141416]/18 dark:text-[#141416] backdrop-blur-xs">
              <Calendar className="size-3.5 text-[#f5c62c] dark:text-[#141416]" />
              <span>{todayFormatted}</span>
            </span>
            {user?.roleLabel && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#cd9933]/25 border border-[#f5c62c]/35 text-xs font-bold text-[#fbe4a6] dark:bg-[#141416] dark:border-[#141416] dark:text-[#f5c62c]">
                <ShieldCheck className="size-3.5" />
                <span>{user.roleLabel}</span>
              </span>
            )}
          </div>
        </div>

        {canViewArchive && (
          <ArchiveSearchInput
            variant="banner"
            placeholder="بحث سريع في الأرشيف عن مجلد أو ملف..."
          />
        )}
      </div>
    </div>
  );
}
