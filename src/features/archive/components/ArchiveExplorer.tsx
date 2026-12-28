import { useState } from "react";
import { CheckSquare, FolderInput, Loader2, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type {
  ArchiveBreadcrumbItem,
  ArchiveFile,
  ArchiveFolder,
  LockedDepartmentFolder,
} from "@/types";
import { useArchiveFolders } from "../hooks/useArchiveFolders";
import { ArchivePathBar } from "./ArchivePathBar";
import {
  ArchiveToolbar,
  type ArchiveContentFilter,
  type ArchiveFolderScopeFilter,
  type ArchiveSortBy,
  type ArchiveViewMode,
} from "./ArchiveToolbar";
import { ArchiveExplorerList } from "./ArchiveExplorerList";
import { getArchiveFileKind } from "../utils/fileHelpers";
import { RenameFolderDialog } from "./RenameFolderDialog";
import { MoveFolderDialog } from "./MoveFolderDialog";
import { FilePreviewDialog } from "./FilePreviewDialog";
import { RenameFileDialog } from "./RenameFileDialog";
import { MoveFileDialog } from "./MoveFileDialog";
import {
  DeleteArchiveItemDialog,
  type DeleteArchiveTarget,
} from "./DeleteArchiveItemDialog";
import {
  ShareArchiveItemDialog,
  type ShareArchiveTarget,
} from "./ShareArchiveItemDialog";

type ActiveArchiveDialog =
  | { type: "rename-folder"; folder: ArchiveFolder }
  | { type: "move-folder"; folder: ArchiveFolder }
  | { type: "preview-file"; file: ArchiveFile }
  | { type: "rename-file"; file: ArchiveFile }
  | { type: "move-files"; files: ArchiveFile[] }
  | { type: "delete"; target: DeleteArchiveTarget }
  | { type: "share"; target: ShareArchiveTarget }
  | null;

const MAX_BULK_FILES = 20;

interface ArchiveExplorerProps {
  folders: ArchiveFolder[];
  files?: ArchiveFile[];
  rootFolderId: number | null;
  breadcrumbs: ArchiveBreadcrumbItem[];
  parentUrl?: string | null;
  title: string;
  subtitle?: string;
  isRootContents?: boolean;
  enableGlobalSearch?: boolean;
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ArchiveExplorer({
  folders,
  files = [],
  rootFolderId,
  breadcrumbs,
  parentUrl = null,
  title,
  subtitle,
  isRootContents = false,
  enableGlobalSearch = false,
  searchPlaceholder = "ابحث في المجلدات والملفات...",
  emptyTitle,
  emptyDescription,
}: ArchiveExplorerProps) {
  const { user } = useAuth();
  const canUpdateFiles = usePermission(ACTIONS.ARCHIVE_UPDATE_FILES);
  const canDeleteFiles = usePermission(ACTIONS.ARCHIVE_DELETE_FILES);
  const canSelectFiles = files.length > 0 && (canUpdateFiles || canDeleteFiles);

  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("grid");
  const [sortBy, setSortBy] = useState<ArchiveSortBy>("name");
  const [scopeFilter, setScopeFilter] =
    useState<ArchiveFolderScopeFilter>("all");
  const [contentFilter, setContentFilter] =
    useState<ArchiveContentFilter>("all");
  const [selectedFileIds, setSelectedFileIds] = useState<number[]>([]);
  const [activeDialog, setActiveDialog] =
    useState<ActiveArchiveDialog>(null);

  const trimmedSearch = searchQuery.trim();
  const isGlobalSearching = enableGlobalSearch && trimmedSearch.length > 0;

  const { data: globalSearchData, isFetching: isSearchingGlobal } =
    useArchiveFolders(
      { search: trimmedSearch, all_levels: true, per_page: 100 },
      isGlobalSearching
    );

  const sourceFolders = isGlobalSearching
    ? (globalSearchData?.data ?? [])
    : folders;

  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const userDepartments = user?.departments ?? [];
  const activeDeptIds = new Set(
    userDepartments
      .filter((dept) => dept.is_active && dept.user_is_active)
      .map((dept) => Number(dept.id))
  );

  // Separate accessible folders from locked department folders
  // Deactivated departments are locked for everyone, including Super Admin
  const accessibleFolders: ArchiveFolder[] = [];
  const lockedDepartments: LockedDepartmentFolder[] = [];

  for (const item of sourceFolders) {
    const isDepartmentFolder = item.department_id !== null;
    const deptId = isDepartmentFolder ? Number(item.department_id) : null;
    const matchingUserDept =
      deptId !== null
        ? userDepartments.find((d) => Number(d.id) === deptId)
        : undefined;
    const deptIsActive =
      item.department?.is_active ?? matchingUserDept?.is_active ?? true;
    const isDepartmentInactive = isDepartmentFolder && !deptIsActive;

    const canOpen =
      !isDepartmentInactive &&
      (isSuperAdmin ||
        !isDepartmentFolder ||
        (deptId !== null && activeDeptIds.has(deptId)));

    if (canOpen) {
      accessibleFolders.push(item);
      continue;
    }

    let reason = `ليس لديك صلاحية الوصول إلى مجلد قسم «${item.name}» لأنه لا ينتمي إلى قسمك النشط.`;
    if (isDepartmentInactive) {
      reason = `قسم «${item.name}» موقوف حالياً ولا يمكن الوصول إلى مجلده.`;
    } else if (matchingUserDept && !matchingUserDept.user_is_active) {
      reason = `عضويتك موقوفة في قسم «${item.name}»؛ ليس لديك صلاحية فتح هذا المجلد.`;
    }

    lockedDepartments.push({
      departmentId: item.id,
      name: item.name,
      reason,
    });
  }

  const normalizedSearch = trimmedSearch.toLowerCase();
  const showFoldersSection =
    contentFilter === "all" || contentFilter === "folders";
  const showFilesSection = contentFilter !== "folders";

  const visibleFolders = showFoldersSection
    ? accessibleFolders
      .filter((item) => {
        if (isRootContents) {
          if (scopeFilter === "departments" && item.department_id === null) {
            return false;
          }
          if (scopeFilter === "general" && item.department_id !== null) {
            return false;
          }
        }
        if (
          !enableGlobalSearch &&
          normalizedSearch &&
          !item.name.toLowerCase().includes(normalizedSearch)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return (b.created_at ?? "").localeCompare(a.created_at ?? "");
        }
        return a.name.localeCompare(b.name, "ar");
      })
    : [];

  const visibleLockedDepartments =
    showFoldersSection && scopeFilter !== "general"
      ? lockedDepartments
        .filter(
          (locked) =>
            enableGlobalSearch ||
            !normalizedSearch ||
            locked.name.toLowerCase().includes(normalizedSearch)
        )
        .sort((a, b) => a.name.localeCompare(b.name, "ar"))
      : [];

  const visibleFiles = showFilesSection
    ? files
      .filter((file) => {
        if (
          normalizedSearch &&
          !file.original_name.toLowerCase().includes(normalizedSearch)
        ) {
          return false;
        }
        const kind = getArchiveFileKind(file.extension, file.mime_type);
        if (contentFilter === "images") return kind === "image";
        if (contentFilter === "documents") return kind !== "image";
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return (b.created_at ?? "").localeCompare(a.created_at ?? "");
        }
        return a.original_name.localeCompare(b.original_name, "ar");
      })
    : [];

  const totalFolders =
    visibleFolders.length + visibleLockedDepartments.length;
  const totalFiles = visibleFiles.length;

  const selectedFiles = visibleFiles.filter((file) =>
    selectedFileIds.includes(file.id)
  );
  const activeSelectedIds = selectedFiles.map((file) => file.id);

  const handleToggleSelectFile = (fileId: number) => {
    setSelectedFileIds((prev) => {
      if (prev.includes(fileId)) {
        return prev.filter((id) => id !== fileId);
      }
      if (prev.length >= MAX_BULK_FILES) {
        toast.info(`يمكن تحديد ${MAX_BULK_FILES} ملفاً كحد أقصى في العملية الواحدة`);
        return prev;
      }
      return [...prev, fileId];
    });
  };

  const handleSelectAllVisibleFiles = () => {
    if (visibleFiles.length > MAX_BULK_FILES) {
      toast.info(`تم تحديد أول ${MAX_BULK_FILES} ملفاً (الحد الأقصى للعملية الواحدة)`);
    }
    setSelectedFileIds(visibleFiles.slice(0, MAX_BULK_FILES).map((file) => file.id));
  };

  const handleClearSelection = () => {
    setSelectedFileIds([]);
  };

  const toolbarTitle = isGlobalSearching ? "نتائج البحث في الأرشيف" : title;
  const toolbarSubtitle = isGlobalSearching
    ? `تم العثور على ${totalFolders} مجلد مطابق لعبارة «${trimmedSearch}»`
    : (subtitle ??
      `${totalFolders} ${totalFolders === 1 ? "مجلد" : "مجلدات"} • ${totalFiles} ${totalFiles === 1 ? "ملف" : "ملفات"}`);

  return (
    <>
      <div
        className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs"
        dir="rtl"
      >
        <ArchivePathBar breadcrumbs={breadcrumbs} parentUrl={parentUrl} />

        {/* Search + Toolbar */}
        <div className="px-4 sm:px-6 pt-4">
          <div className="relative max-w-sm">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 pl-4 pr-10 rounded-xl bg-surface-alt/40 border-border text-sm"
            />
            <Search className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <ArchiveToolbar
          title={toolbarTitle}
          subtitle={toolbarSubtitle}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          showScopeTabs={isRootContents}
          scopeFilter={scopeFilter}
          onScopeFilterChange={setScopeFilter}
          showContentTabs={!isRootContents && files.length > 0}
          contentFilter={contentFilter}
          onContentFilterChange={setContentFilter}
        />

        {canSelectFiles && selectedFiles.length > 0 && (
          <div className="px-4 sm:px-6 py-3 border-b border-border bg-primary/[0.04] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center flex-wrap gap-2.5 text-xs sm:text-sm font-bold text-foreground">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-extrabold">
                <CheckSquare className="size-3.5" />
                <span>
                  تم تحديد {selectedFiles.length}{" "}
                  {selectedFiles.length === 1 ? "ملف" : "ملفات"}
                </span>
              </span>
              {selectedFiles.length < Math.min(visibleFiles.length, MAX_BULK_FILES) && (
                <button
                  type="button"
                  onClick={handleSelectAllVisibleFiles}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  تحديد الكل
                  {visibleFiles.length > MAX_BULK_FILES
                    ? ` (أول ${MAX_BULK_FILES})`
                    : ` (${visibleFiles.length})`}
                </button>
              )}
              <button
                type="button"
                onClick={handleClearSelection}
                className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
                <span>إلغاء التحديد</span>
              </button>
            </div>

            <div className="flex items-center flex-wrap gap-2 shrink-0">
              {canUpdateFiles && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setActiveDialog({ type: "move-files", files: selectedFiles })
                  }
                  className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs gap-1.5 cursor-pointer"
                >
                  <FolderInput className="size-3.5" />
                  <span>نقل المحدد</span>
                </Button>
              )}
              {canDeleteFiles && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() =>
                    setActiveDialog({
                      type: "delete",
                      target: { type: "files", items: selectedFiles },
                    })
                  }
                  className="h-9 px-4 rounded-xl font-bold text-xs gap-1.5 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>حذف المحدد</span>
                </Button>
              )}
            </div>
          </div>
        )}

        {isSearchingGlobal ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-muted-foreground text-xs sm:text-sm">
              جاري البحث في الأرشيف...
            </p>
          </div>
        ) : (
          <ArchiveExplorerList
            folders={visibleFolders}
            files={visibleFiles}
            lockedDepartments={visibleLockedDepartments}
            rootFolderId={rootFolderId}
            viewMode={viewMode}
            canSelectFiles={canSelectFiles}
            selectedFileIds={activeSelectedIds}
            onToggleSelectFile={handleToggleSelectFile}
            onRename={(folder) =>
              setActiveDialog({ type: "rename-folder", folder })
            }
            onMove={(folder) =>
              setActiveDialog({ type: "move-folder", folder })
            }
            onShareFolder={(folder) =>
              setActiveDialog({
                type: "share",
                target: { type: "folder", item: folder },
              })
            }
            onDeleteFolder={(folder) =>
              setActiveDialog({
                type: "delete",
                target: { type: "folder", item: folder },
              })
            }
            onPreviewFile={(file) =>
              setActiveDialog({ type: "preview-file", file })
            }
            onRenameFile={(file) =>
              setActiveDialog({ type: "rename-file", file })
            }
            onMoveFile={(file) =>
              setActiveDialog({ type: "move-files", files: [file] })
            }
            onShareFile={(file) =>
              setActiveDialog({
                type: "share",
                target: { type: "file", item: file },
              })
            }
            onDeleteFile={(file) =>
              setActiveDialog({
                type: "delete",
                target: { type: "file", item: file },
              })
            }
            emptyTitle={
              trimmedSearch ? "لا توجد عناصر مطابقة لبحثك" : emptyTitle
            }
            emptyDescription={
              trimmedSearch
                ? "جرّب البحث باسم آخر أو امسح مربع البحث."
                : emptyDescription
            }
          />
        )}
      </div>

      <RenameFolderDialog
        folder={
          activeDialog?.type === "rename-folder" ? activeDialog.folder : null
        }
        open={activeDialog?.type === "rename-folder"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      />

      <MoveFolderDialog
        folder={
          activeDialog?.type === "move-folder" ? activeDialog.folder : null
        }
        rootFolderId={rootFolderId}
        open={activeDialog?.type === "move-folder"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      />

      <FilePreviewDialog
        file={activeDialog?.type === "preview-file" ? activeDialog.file : null}
        open={activeDialog?.type === "preview-file"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      />

      <RenameFileDialog
        file={activeDialog?.type === "rename-file" ? activeDialog.file : null}
        open={activeDialog?.type === "rename-file"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      />

      <MoveFileDialog
        files={activeDialog?.type === "move-files" ? activeDialog.files : []}
        rootFolderId={rootFolderId}
        open={activeDialog?.type === "move-files"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        onSuccess={handleClearSelection}
      />

      <DeleteArchiveItemDialog
        target={activeDialog?.type === "delete" ? activeDialog.target : null}
        open={activeDialog?.type === "delete"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
        onSuccess={() => {
          if (activeDialog?.type === "delete" && activeDialog.target.type === "files") {
            handleClearSelection();
          }
        }}
      />

      <ShareArchiveItemDialog
        target={activeDialog?.type === "share" ? activeDialog.target : null}
        open={activeDialog?.type === "share"}
        onOpenChange={(open) => !open && setActiveDialog(null)}
      />
    </>
  );
}
