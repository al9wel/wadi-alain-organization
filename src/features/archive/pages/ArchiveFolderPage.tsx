import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  Link2,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useHasAnyPermission, usePermission } from "@/hooks/usePermission";
import Unauthorized from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { useArchiveFolderDetails } from "../hooks/useArchiveFolderDetails";
import { ArchiveExplorer } from "../components/ArchiveExplorer";
import { CreateFolderDialog } from "../components/CreateFolderDialog";

export function ArchiveFolderPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const canView = usePermission(ACTIONS.ARCHIVE_VIEW);
  const canUploadFiles = usePermission(ACTIONS.ARCHIVE_UPLOAD_FILES);
  const canManageShares = useHasAnyPermission([
    ACTIONS.SHARED_LINKS_VIEW,
    ACTIONS.SHARED_LINKS_UPDATE,
    ACTIONS.SHARED_LINKS_REVOKE,
  ]);
  const { data, isPending, isError, error, refetch } =
    useArchiveFolderDetails(folderId);

  if (!canView) return <Unauthorized />;

  if (isError) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "تعذر فتح هذا المجلد أو ليس لديك صلاحية الوصول إليه.";
    const isAccessDenied =
      errorMessage.includes("صلاحية") ||
      errorMessage.includes("قسمك") ||
      errorMessage.includes("403");

    if (isAccessDenied) {
      return (
        <div
          className="max-w-xl mx-auto my-12 bg-card border border-border rounded-3xl p-8 text-center space-y-4 shadow-xs"
          dir="rtl"
        >
          <div className="size-16 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="size-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-extrabold text-foreground">
              غير مصرّح بالوصول إلى هذا المجلد
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {errorMessage}
            </p>
          </div>
          <Link
            to={ROUTES.DASHBOARD.ARCHIVE}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow transition-colors cursor-pointer"
          >
            <ArrowRight className="size-4 shrink-0" />
            <span>العودة إلى الأرشيف</span>
          </Link>
        </div>
      );
    }

    return <ErrorState onRetry={() => refetch()} />;
  }

  const folder = data?.data ?? null;
  const isInactiveDepartmentFolder =
    folder !== null &&
    folder.department_id !== null &&
    folder.department?.is_active === false;

  if (isInactiveDepartmentFolder && folder) {
    return (
      <div
        className="max-w-xl mx-auto my-12 bg-card border border-border rounded-3xl p-8 text-center space-y-4 shadow-xs"
        dir="rtl"
      >
        <div className="size-16 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <ShieldAlert className="size-8" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-extrabold text-foreground">
            قسم موقوف حالياً
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            قسم «{folder.department?.name || folder.name}» موقوف حالياً ولا يمكن
            الدخول إلى مجلده أو رفع ملفات داخله.
          </p>
        </div>
        <Link
          to={ROUTES.DASHBOARD.ARCHIVE}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow transition-colors cursor-pointer"
        >
          <ArrowRight className="size-4 shrink-0" />
          <span>العودة إلى الأرشيف</span>
        </Link>
      </div>
    );
  }

  const isRootFolder = Boolean(folder && folder.parent_id === null);
  const breadcrumbs =
    folder?.breadcrumbs && folder.breadcrumbs.length > 0
      ? folder.breadcrumbs
      : folder
        ? [{ id: folder.id, name: folder.name }]
        : [];
  const rootFolderId = breadcrumbs[0]?.id ?? folder?.id ?? null;
  const parentUrl =
    breadcrumbs.length > 1
      ? ROUTES.DASHBOARD.ARCHIVE_FOLDER(breadcrumbs[breadcrumbs.length - 2].id)
      : ROUTES.DASHBOARD.ARCHIVE;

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
            {folder && (
              <>
                <ChevronLeft className="size-3 text-muted-foreground/60" />
                <span className="text-[#8f6b24] dark:text-[#e6cc99]">
                  {folder.name}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            {folder?.name ?? "الأرشيف الإلكتروني"}
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {isRootFolder
              ? "مجلدات الأقسام الإدارية والمجلدات العامة المشتركة داخل الأرشيف الرئيسي"
              : folder?.department
                ? `مجلد تابع لقسم «${folder.department.name}» — يمكنك إنشاء مجلدات فرعية بداخله بلا حدود`
                : "مجلد عام مشترك متاح لجميع الموظفين المصرح لهم بالأرشيف"}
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

          {canUploadFiles && folder && (
            <Link
              to={`${ROUTES.DASHBOARD.ARCHIVE_UPLOAD}?folder=${folder.id}`}
              className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-2xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs sm:text-sm shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="size-4 shrink-0" />
              <span>رفع ملف</span>
            </Link>
          )}

          {folder && (
            <CreateFolderDialog
              parentId={folder.id}
              inheritedDepartmentName={folder.department?.name ?? null}
              locationBreadcrumbs={breadcrumbs}
              buttonLabel={isRootFolder ? "مجلد عام جديد" : "إنشاء مجلد جديد"}
            />
          )}
        </div>
      </div>

      {isPending || !folder ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse text-sm">
            جاري تحميل محتويات المجلد...
          </p>
        </div>
      ) : (
        <ArchiveExplorer
          key={folder.id}
          folders={folder.children ?? []}
          files={folder.files ?? []}
          rootFolderId={rootFolderId}
          breadcrumbs={breadcrumbs}
          parentUrl={parentUrl}
          title="المجلدات والملفات"
          isRootContents={isRootFolder}
          searchPlaceholder="ابحث داخل هذا المجلد..."
          emptyTitle="هذا المجلد فارغ حالياً"
          emptyDescription="اضغط على زر «إنشاء مجلد جديد» أو «رفع ملف» بالأعلى لإضافة محتوى هنا."
        />
      )}
    </div>
  );
}
