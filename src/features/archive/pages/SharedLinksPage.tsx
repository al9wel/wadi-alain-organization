import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft } from "lucide-react";
import Unauthorized from "@/app/pages/Unauthorized";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useHasAnyPermission } from "@/hooks/usePermission";
import { SharedLinksList } from "../components/SharedLinksList";

export function SharedLinksPage() {
  const canManageShares = useHasAnyPermission([
    ACTIONS.SHARED_LINKS_VIEW,
    ACTIONS.SHARED_LINKS_UPDATE,
    ACTIONS.SHARED_LINKS_REVOKE,
  ]);

  if (!canManageShares) return <Unauthorized />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5 text-right">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الإدارة
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <Link
              to={ROUTES.DASHBOARD.ARCHIVE}
              className="hover:text-primary transition-colors"
            >
              الأرشيف
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">
              روابط المشاركة
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            إدارة روابط المشاركة
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            متابعة روابط مشاركة الملفات والمجلدات، وتعديل صلاحياتها أو مدتها أو
            إلغاؤها
          </p>
        </div>

        <Link
          to={ROUTES.DASHBOARD.ARCHIVE}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-2xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs sm:text-sm shadow-sm transition-colors shrink-0 self-start sm:self-auto"
        >
          <ArrowRight className="size-4 shrink-0" />
          <span>العودة إلى الأرشيف</span>
        </Link>
      </div>

      <SharedLinksList />
    </div>
  );
}
