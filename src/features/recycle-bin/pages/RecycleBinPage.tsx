import { AlertCircle, ChevronLeft, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import Unauthorized from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import { useRecycleBinItems } from "../hooks/useRecycleBinItems";
import { useRecycleBinStats } from "../hooks/useRecycleBinStats";
import { RecycleBinStatsCards } from "../components/RecycleBinStatsCards";
import { RecycleBinAnalyticsRow } from "../components/RecycleBinAnalyticsRow";
import { EmptyRecycleBinDialog } from "../components/EmptyRecycleBinDialog";
import { DataTable } from "../components/data-table";
import { columns } from "../components/columns";

export function RecycleBinPage() {
  const canView = usePermission(ACTIONS.RECYCLE_BIN_VIEW);
  const { data, isPending, isError, refetch } = useRecycleBinItems({
    per_page: 100,
  });
  const { data: statsRes, isPending: isStatsPending } = useRecycleBinStats();

  if (!canView) return <Unauthorized />;

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const items = data?.data ?? [];
  const stats = statsRes?.data;
  const totalCount = stats?.total_deleted_count ?? items.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8" dir="rtl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5 text-right">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-bold">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الإدارة
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-foreground">سلة المحذوفات</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            سلة المحذوفات
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            استعد المجلدات والملفات المحذوفة إلى مسارها الأصلي أو احذفها نهائياً
            لتفريغ مساحة التخزين السحابي
          </p>
        </div>

        <EmptyRecycleBinDialog totalCount={totalCount} />
      </div>

      {isPending ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse text-sm">
            جاري تحميل سلة المحذوفات...
          </p>
        </div>
      ) : (
        <>
          <RecycleBinStatsCards stats={stats} isPending={isStatsPending} />

          <RecycleBinAnalyticsRow stats={stats} items={items} />

          <div className="bg-[var(--feedback-warning-bg)] border border-[var(--feedback-warning-border)]/70 rounded-2xl p-4 flex items-start gap-3 text-[var(--feedback-warning-fg)]">
            <AlertCircle className="size-5 shrink-0 text-[#cd9933] mt-0.5" />
            <p className="text-xs leading-relaxed font-medium">
              العناصر الموجودة هنا محفوظة مؤقتاً ولا تزال تحتفظ بمساحتها في AWS
              S3 حتى يتم حذفها نهائياً؛ الحذف النهائي أو تفريغ السلة إجراء لا
              يمكن التراجع عنه.
            </p>
          </div>

          <DataTable columns={columns} data={items} stats={stats} />
        </>
      )}
    </div>
  );
}
