import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Folder,
  Globe,
  HardDrive,
  Lock,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";
import type { ArchiveFile, ArchiveFolder, LockedDepartmentFolder } from "@/types";
import {
  WindowsFolderIcon,
  type WindowsFolderVariant,
} from "./WindowsFolderIcon";
import { FolderActions } from "./FolderActions";
import { ArchiveFileItem } from "./ArchiveFileItem";
import type { ArchiveViewMode } from "./ArchiveToolbar";

interface ArchiveExplorerListProps {
  folders: ArchiveFolder[];
  files?: ArchiveFile[];
  lockedDepartments?: LockedDepartmentFolder[];
  rootFolderId?: number | null;
  viewMode: ArchiveViewMode;
  canSelectFiles?: boolean;
  selectedFileIds?: number[];
  onToggleSelectFile?: (fileId: number) => void;
  onRename: (folder: ArchiveFolder) => void;
  onMove: (folder: ArchiveFolder) => void;
  onShareFolder: (folder: ArchiveFolder) => void;
  onDeleteFolder: (folder: ArchiveFolder) => void;
  onPreviewFile: (file: ArchiveFile) => void;
  onRenameFile: (file: ArchiveFile) => void;
  onMoveFile: (file: ArchiveFile) => void;
  onShareFile: (file: ArchiveFile) => void;
  onDeleteFile: (file: ArchiveFile) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

function resolveFolderVariant(
  folder: ArchiveFolder,
  rootFolderId?: number | null
): WindowsFolderVariant {
  if (folder.parent_id === null) return "root";
  if (
    rootFolderId != null &&
    Number(folder.parent_id) === Number(rootFolderId) &&
    folder.department_id !== null
  ) {
    return "department";
  }
  if (folder.department_id === null) return "general";
  return "subfolder";
}

function formatArabicDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("ar-YE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const INITIAL_FILES_BATCH = 48;
const FILES_BATCH_STEP = 48;

export function ArchiveExplorerList({
  folders,
  files = [],
  lockedDepartments = [],
  rootFolderId,
  viewMode,
  canSelectFiles = false,
  selectedFileIds = [],
  onToggleSelectFile,
  onRename,
  onMove,
  onShareFolder,
  onDeleteFolder,
  onPreviewFile,
  onRenameFile,
  onMoveFile,
  onShareFile,
  onDeleteFile,
  emptyTitle = "لا توجد مجلدات أو ملفات في هذا المسار",
  emptyDescription = "يمكنك إنشاء مجلد جديد أو رفع ملفات لتنظيم وثائقك داخل هذا الموقع.",
}: ArchiveExplorerListProps) {
  const [renderedFilesCount, setRenderedFilesCount] = useState(INITIAL_FILES_BATCH);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const visibleFiles = files.slice(0, renderedFilesCount);
  const hasMoreFiles = files.length > visibleFiles.length;
  const selectedFileIdSet = new Set(selectedFileIds);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || !hasMoreFiles || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRenderedFilesCount((prev) => prev + FILES_BATCH_STEP);
        }
      },
      { rootMargin: "320px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreFiles, visibleFiles.length]);

  const handleLockedClick = (locked: LockedDepartmentFolder) => {
    toast.error(locked.reason);
  };

  if (
    folders.length === 0 &&
    files.length === 0 &&
    lockedDepartments.length === 0
  ) {
    return (
      <div className="py-16 px-6 text-center space-y-3" dir="rtl">
        <div className="mx-auto flex justify-center opacity-75">
          <WindowsFolderIcon variant="subfolder" size="lg" />
        </div>
        <h3 className="text-base font-extrabold text-foreground">
          {emptyTitle}
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
          {emptyDescription}
        </p>
      </div>
    );
  }

  /* ── WINDOWS EXPLORER GRID VIEW ── */
  if (viewMode === "grid") {
    return (
      <div
        className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        dir="rtl"
      >
        {folders.map((folder) => {
          const variant = resolveFolderVariant(folder, rootFolderId);
          const childCount = folder.children_count ?? folder.children?.length ?? 0;

          return (
            <div
              key={folder.id}
              className="group relative rounded-2xl border border-border bg-card hover:border-primary/45 hover:bg-primary/[0.02] hover:shadow-sm transition-all p-4 flex flex-col justify-between gap-3"
            >
              {/* Top Actions Menu */}
              <div className="flex items-start justify-between gap-2">
                <Link
                  to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(folder.id)}
                  className="flex-1 min-w-0"
                >
                  <WindowsFolderIcon
                    variant={variant}
                    hasContents={childCount > 0}
                    size="lg"
                    className="transition-transform duration-200 group-hover:scale-105"
                  />
                </Link>

                <FolderActions
                  folder={folder}
                  rootFolderId={rootFolderId}
                  onRename={onRename}
                  onMove={onMove}
                  onShare={onShareFolder}
                  onDelete={onDeleteFolder}
                />
              </div>

              {/* Clickable Folder Meta */}
              <Link
                to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(folder.id)}
                className="space-y-2 text-right block"
              >
                <h3
                  className="text-sm sm:text-base font-extrabold text-foreground group-hover:text-primary transition-colors truncate"
                  title={folder.name}
                >
                  {folder.name}
                </h3>

                <div className="flex items-center flex-wrap gap-1.5">
                  {variant === "root" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary text-primary text-[10px] font-bold">
                      <HardDrive className="size-3" />
                      <span>الجذر الرئيسي</span>
                    </span>
                  )}

                  {folder.department && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#f2f2f7] dark:bg-[#2a2a30] text-[#020066] dark:text-[#f5c62c] text-[10px] font-bold truncate max-w-[160px]">
                      <Building2 className="size-3 shrink-0" />
                      <span className="truncate">{folder.department.name}</span>
                    </span>
                  )}

                  {variant === "general" && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                      <Globe className="size-3" />
                      <span>مجلد عام</span>
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-[11px] font-bold text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Folder className="size-3 text-[#cd9933]" />
                    <span>
                      {childCount} {childCount === 1 ? "مجلد" : "مجلدات"}
                    </span>
                  </span>
                  <span>{formatArabicDate(folder.created_at)}</span>
                </div>
              </Link>
            </div>
          );
        })}

        {/* Locked Department Folders (unauthorized / inactive membership) */}
        {lockedDepartments.map((locked) => (
          <button
            key={`locked-${locked.departmentId}`}
            type="button"
            onClick={() => handleLockedClick(locked)}
            className="group relative rounded-2xl border border-dashed border-border bg-muted/30 hover:bg-muted/50 transition-all p-4 flex flex-col justify-between gap-3 text-right cursor-not-allowed opacity-80"
          >
            <div className="flex items-start justify-between gap-2 w-full">
              <WindowsFolderIcon variant="locked" size="lg" />
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[10px] font-bold">
                <Lock className="size-3" />
                <span>مقفل</span>
              </span>
            </div>

            <div className="space-y-1.5 w-full">
              <h3 className="text-sm sm:text-base font-extrabold text-muted-foreground truncate">
                {locked.name}
              </h3>
              <p className="text-[11px] text-muted-foreground/90 line-clamp-2">
                {locked.reason}
              </p>
            </div>
          </button>
        ))}

        {/* Files (rendered progressively in batches for huge folders) */}
        {visibleFiles.map((file) => (
          <ArchiveFileItem
            key={`file-${file.id}`}
            file={file}
            viewMode="grid"
            selectable={canSelectFiles}
            selected={selectedFileIdSet.has(file.id)}
            onToggleSelect={onToggleSelectFile}
            onPreview={onPreviewFile}
            onRename={onRenameFile}
            onMove={onMoveFile}
            onShare={onShareFile}
            onDelete={onDeleteFile}
          />
        ))}

        {hasMoreFiles && (
          <div
            ref={loadMoreRef}
            className="col-span-full py-3 flex justify-center"
          >
            <button
              type="button"
              onClick={() =>
                setRenderedFilesCount((prev) => prev + FILES_BATCH_STEP)
              }
              className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground cursor-pointer transition-colors"
            >
              عرض المزيد من الملفات ({files.length - visibleFiles.length} متبقي)
            </button>
          </div>
        )}
      </div>
    );
  }

  /* ── FIGMA LIST VIEW (43:10889) ── */
  return (
    <div className="p-4 sm:p-6 space-y-3" dir="rtl">
      {folders.map((folder) => {
        const variant = resolveFolderVariant(folder, rootFolderId);
        const childCount = folder.children_count ?? folder.children?.length ?? 0;

        return (
          <div
            key={folder.id}
            className="group rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-primary/[0.02] transition-all p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <Link
              to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(folder.id)}
              className="flex items-center gap-4 min-w-0 flex-1"
            >
              <div className="size-14 sm:size-16 rounded-2xl bg-surface-alt/80 border border-border/60 flex items-center justify-center shrink-0">
                <WindowsFolderIcon
                  variant={variant}
                  hasContents={childCount > 0}
                  size="md"
                  className="transition-transform duration-200 group-hover:scale-105"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 text-right">
                <div className="flex items-center flex-wrap gap-2">
                  <h3 className="text-base font-extrabold text-foreground group-hover:text-primary transition-colors truncate">
                    {folder.name}
                  </h3>

                  {variant === "root" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-bold">
                      <HardDrive className="size-3" />
                      <span>المجلد الجذري</span>
                    </span>
                  )}

                  {folder.department && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f2f2f7] dark:bg-[#2a2a30] text-[#020066] dark:text-[#f5c62c] text-[11px] font-bold">
                      <Building2 className="size-3" />
                      <span>{folder.department.name}</span>
                    </span>
                  )}

                  {variant === "general" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold">
                      <Globe className="size-3" />
                      <span>مجلد عام (للجميع)</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Folder className="size-3.5 text-[#cd9933]" />
                    <span>
                      {childCount} {childCount === 1 ? "مجلد فرعي" : "مجلدات فرعية"}
                    </span>
                  </span>

                  {folder.creator && (
                    <span className="inline-flex items-center gap-1.5">
                      <UserIcon className="size-3.5 text-muted-foreground/70" />
                      <span>{folder.creator.name}</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-[#cd9933]" />
                    <span>{formatArabicDate(folder.created_at)}</span>
                  </span>
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2 shrink-0 justify-end">
              <Link
                to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(folder.id)}
                className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs shadow transition-colors cursor-pointer"
              >
                <span>فتح المجلد</span>
                <ArrowLeft className="size-3.5 shrink-0" />
              </Link>

              <FolderActions
                folder={folder}
                rootFolderId={rootFolderId}
                onRename={onRename}
                onMove={onMove}
                onShare={onShareFolder}
                onDelete={onDeleteFolder}
              />
            </div>
          </div>
        );
      })}

      {/* Locked Department Rows */}
      {lockedDepartments.map((locked) => (
        <button
          key={`locked-row-${locked.departmentId}`}
          type="button"
          onClick={() => handleLockedClick(locked)}
          className="w-full rounded-2xl border border-dashed border-border bg-muted/30 hover:bg-muted/50 transition-all p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-right cursor-not-allowed opacity-80"
        >
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <div className="size-14 sm:size-16 rounded-2xl bg-muted/60 border border-border/60 flex items-center justify-center shrink-0">
              <WindowsFolderIcon variant="locked" size="md" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center flex-wrap gap-2">
                <h3 className="text-base font-extrabold text-muted-foreground truncate">
                  {locked.name}
                </h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[11px] font-bold">
                  <Lock className="size-3" />
                  <span>غير مصرّح بالدخول</span>
                </span>
              </div>
              <p className="text-xs text-muted-foreground">{locked.reason}</p>
            </div>
          </div>
        </button>
      ))}

      {/* Files (rendered progressively in batches for huge folders) */}
      {visibleFiles.map((file) => (
        <ArchiveFileItem
          key={`file-row-${file.id}`}
          file={file}
          viewMode="list"
          selectable={canSelectFiles}
          selected={selectedFileIdSet.has(file.id)}
          onToggleSelect={onToggleSelectFile}
          onPreview={onPreviewFile}
          onRename={onRenameFile}
          onMove={onMoveFile}
          onShare={onShareFile}
          onDelete={onDeleteFile}
        />
      ))}

      {hasMoreFiles && (
        <div ref={loadMoreRef} className="py-3 flex justify-center">
          <button
            type="button"
            onClick={() =>
              setRenderedFilesCount((prev) => prev + FILES_BATCH_STEP)
            }
            className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground cursor-pointer transition-colors"
          >
            عرض المزيد من الملفات ({files.length - visibleFiles.length} متبقي)
          </button>
        </div>
      )}
    </div>
  );
}
