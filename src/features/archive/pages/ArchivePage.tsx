import { Link } from "react-router-dom";
import { ChevronLeft, Link2, Loader2, Upload } from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useHasAnyPermission, usePermission } from "@/hooks/usePermission";
import Unauthorized from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { useArchiveFolders } from "../hooks/useArchiveFolders";
import { ArchiveExplorer } from "../components/ArchiveExplorer";
import { CreateFolderDialog } from "../components/CreateFolderDialog";

export function ArchivePage() {
  const canView = usePermission(ACTIONS.ARCHIVE_VIEW);
  const canUploadFiles = usePermission(ACTIONS.ARCHIVE_UPLOAD_FILES);
  const canManageShares = useHasAnyPermission([
    ACTIONS.SHARED_LINKS_VIEW,
    ACTIONS.SHARED_LINKS_UPDATE,
    ACTIONS.SHARED_LINKS_REVOKE,
  ]);
  const { data, isPending, isError, refetch } = useArchiveFolders({
    parent_id: "",
    per_page: 100,
  });

  if (!canView) return <Unauthorized />;

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const folders = data?.data ?? [];
  const rootMeta = data?.meta?.root_folder ?? null;
  const rootFolderId = rootMeta?.id ?? folders[0]?.id ?? null;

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
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">الأرشيف</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            الأرشيف الإلكتروني
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            تصفّح مجلدات المؤسسة وملفاتها بنظام هرمي منظّم حسب الأقسام والصلاحيات
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5 shrink-0">
          {canManageShares && (
            <Link
              to={ROUTES.DASHBOARD.ARCHIVE_SHARES}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-2xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Link2 className="size-4 shrink-0 text-[#cd9933]" />
              <span>روابط المشاركة</span>
            </Link>
          )}

          {canUploadFiles && (
            <Link
              to={ROUTES.DASHBOARD.ARCHIVE_UPLOAD}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-2xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="size-4 shrink-0" />
              <span>رفع ملف</span>
            </Link>
          )}

          <CreateFolderDialog
            parentId={rootFolderId}
            locationBreadcrumbs={
              rootMeta ? [{ id: rootMeta.id, name: rootMeta.name }] : []
            }
          />
        </div>
      </div>

      {isPending ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse text-sm">
            جاري تحميل الأرشيف الإلكتروني...
          </p>
        </div>
      ) : (
        <ArchiveExplorer
          folders={folders}
          rootFolderId={rootFolderId}
          breadcrumbs={[]}
          parentUrl={null}
          title="المجلد الجذري للأرشيف"
          subtitle="افتح المجلد الرئيسي للوصول إلى مجلدات الأقسام والمجلدات العامة"
          enableGlobalSearch
          searchPlaceholder="ابحث في جميع مجلدات الأرشيف..."
          emptyTitle="لم يتم العثور على المجلد الجذري للأرشيف"
          emptyDescription="تأكد من تشغيل Seeder المجلد الجذري للأرشيف في الباكند."
        />
      )}
    </div>
  );
}
