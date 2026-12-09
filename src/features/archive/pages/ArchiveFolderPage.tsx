import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  Loader2,
  ShieldAlert,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import Unauthorized from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { useArchiveFolderDetails } from "../hooks/useArchiveFolderDetails";
import { ArchiveExplorer } from "../components/ArchiveExplorer";
import { CreateFolderDialog } from "../components/CreateFolderDialog";

export function ArchiveFolderPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const canView = usePermission(ACTIONS.ARCHIVE_VIEW);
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
          <Button
            asChild
            className="h-11 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 cursor-pointer"
          >
            <Link to={ROUTES.DASHBOARD.ARCHIVE}>
              <ArrowRight className="size-4" />
              <span>العودة إلى الأرشيف</span>
            </Link>
          </Button>
        </div>
      );
    }

    return <ErrorState onRetry={() => refetch()} />;
  }

  const folder = data?.data ?? null;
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

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            disabled
            title="رفع الملفات سيتم تفعيله قريباً"
            className="h-11 px-4 rounded-2xl border-border bg-card font-bold text-xs sm:text-sm gap-2 opacity-70"
          >
            <Upload className="size-4" />
            <span>رفع ملف</span>
            <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
              قريباً
            </span>
          </Button>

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
          rootFolderId={rootFolderId}
          breadcrumbs={breadcrumbs}
          parentUrl={parentUrl}
          title="المجلدات والمحتويات"
          isRootContents={isRootFolder}
          searchPlaceholder="ابحث داخل هذا المجلد..."
          emptyTitle="هذا المجلد فارغ حالياً"
          emptyDescription="اضغط على زر «إنشاء مجلد جديد» بالأعلى لإنشاء أول مجلد فرعي هنا."
        />
      )}
    </div>
  );
}
