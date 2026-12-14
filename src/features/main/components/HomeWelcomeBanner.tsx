import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Search, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";

export function HomeWelcomeBanner() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);
  const [query, setQuery] = useState("");

  const todayFormatted = new Date().toLocaleDateString("ar-YE", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canViewArchive) return;
    navigate(ROUTES.DASHBOARD.ARCHIVE);
  };

  return (
    <div
      className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#020066] via-[#0c1180] to-[#1a2299] text-white dark:from-[#d4a30e] dark:via-[#f2be1a] dark:to-[#f5c62c] dark:text-[#141416] p-6 sm:p-7 shadow-sm"
      dir="rtl"
    >
      {/* Decorative Concentric Circles matching Figma (139:11904) */}
      <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full border border-white/10 bg-white/[0.03] dark:border-[#141416]/12 dark:bg-[#141416]/[0.05]" />
      <div className="pointer-events-none absolute -left-40 -top-40 size-[420px] rounded-full border border-white/10 dark:border-[#141416]/10" />
      <div className="pointer-events-none absolute -left-56 -top-56 size-[560px] rounded-full border border-white/[0.06] dark:border-[#141416]/[0.07]" />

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
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="size-4 absolute right-4 top-1/2 -translate-y-1/2 text-white/70 dark:text-[#141416]/70 pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="بحث سريع في الأرشيف... اضغط Enter للانتقال للأرشيف"
              className="h-11 pr-11 pl-4 rounded-2xl bg-white/12 border-white/20 text-white placeholder:text-white/65 focus-visible:ring-[#f5c62c]/60 dark:bg-[#141416]/12 dark:border-[#141416]/20 dark:text-[#141416] dark:placeholder:text-[#141416]/65 dark:focus-visible:ring-[#141416]/40 text-xs sm:text-sm"
            />
          </form>
        )}
      </div>
    </div>
  );
}
