import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ChevronLeft, Loader2 } from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import Unauthorized from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { useArchiveFolders } from "../hooks/useArchiveFolders";
import { useArchiveFolderDetails } from "../hooks/useArchiveFolderDetails";
import { ArchiveUploadForm } from "../components/ArchiveUploadForm";

export function ArchiveUploadPage() {
  const [searchParams] = useSearchParams();
  const canUpload = usePermission(ACTIONS.ARCHIVE_UPLOAD_FILES);

  const rawFolderParam = searchParams.get("folder");
  const initialFolderId = rawFolderParam ? Number(rawFolderParam) : null;

  const {
    data: rootListData,
    isPending: isLoadingRootId,
    isError: isRootListError,
    refetch: refetchRootList,
  } = useArchiveFolders({ parent_id: "", per_page: 1 }, canUpload);

  const rootFolderId =
    rootListData?.meta?.root_folder?.id ?? rootListData?.data?.[0]?.id ?? null;

  const {
    data: rootTreeData,
    isPending: isLoadingTree,
    isError: isTreeError,
    refetch: refetchTree,
  } = useArchiveFolderDetails(rootFolderId, canUpload && Boolean(rootFolderId));

  if (!canUpload) return <Unauthorized />;

  if (isRootListError || isTreeError) {
    return (
      <ErrorState
        onRetry={() => {
          refetchRootList();
          refetchTree();
        }}
      />
    );
  }

  const backUrl = initialFolderId
    ? ROUTES.DASHBOARD.ARCHIVE_FOLDER(initialFolderId)
    : ROUTES.DASHBOARD.ARCHIVE;

  const isLoading = isLoadingRootId || isLoadingTree || !rootTreeData?.data;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-8" dir="rtl">
      {/* Page Header matching Figma (43:13294) */}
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
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">رفع ملف</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            رفع وأرشفة ملفات
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            اسحب الملفات وأفلتها أو اخترها من جهازك لتُحفظ مشفّرة على Amazon S3
          </p>
        </div>

        <Link
          to={backUrl}
          className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-2xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs sm:text-sm shadow-sm transition-colors shrink-0 self-start sm:self-auto"
        >
          <ArrowRight className="size-4 shrink-0" />
          <span>العودة إلى الأرشيف</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse text-sm">
            جاري تجهيز شجرة المجلدات للرفع...
          </p>
        </div>
      ) : (
        <ArchiveUploadForm
          rootTree={rootTreeData.data}
          initialFolderId={initialFolderId}
        />
      )}
    </div>
  );
}
