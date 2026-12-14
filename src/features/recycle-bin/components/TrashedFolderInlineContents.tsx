import { useState } from "react";
import { FileText, Folder, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { TrashedFileItem, TrashedFolderItem, TrashedItem } from "@/types";
import { useTrashedFolderDetails } from "../hooks/useTrashedFolderDetails";
import { RestoreItemDialog } from "./RestoreItemDialog";
import { ForceDeleteItemDialog } from "./ForceDeleteItemDialog";

interface TrashedFolderInlineContentsProps {
  folder: TrashedFolderItem;
}

function TrashedNestedFileRow({
  file,
  canRestore,
  canForceDelete,
  onRestore,
  onForceDelete,
}: {
  file: TrashedFileItem;
  canRestore: boolean;
  canForceDelete: boolean;
  onRestore: (item: TrashedItem) => void;
  onForceDelete: (item: TrashedItem) => void;
}) {
  const ext = (file.extension ?? "FILE").toUpperCase().slice(0, 4);

  return (
    <div className="rounded-xl border border-border/80 bg-card px-3 py-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="size-8 rounded-lg bg-secondary/80 border border-border flex items-center justify-center shrink-0">
          {file.extension ? (
            <span className="text-[9px] font-black text-primary">{ext}</span>
          ) : (
            <FileText className="size-4 text-primary" />
          )}
        </div>

        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3 text-right">
          <span
            className="text-xs sm:text-sm font-bold text-foreground truncate"
            title={file.original_name}
          >
            {file.original_name}
          </span>
          <span className="text-[11px] font-bold text-muted-foreground shrink-0">
            {file.size_human}
          </span>
        </div>
      </div>

      {(canRestore || canForceDelete) && (
        <div className="flex items-center gap-1.5 shrink-0">
          {canRestore && (
            <Button
              type="button"
              size="icon"
              title="استعادة الملف"
              onClick={() => onRestore(file)}
              className="size-9 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground cursor-pointer"
            >
              <RotateCcw className="size-4" />
            </Button>
          )}
          {canForceDelete && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              title="حذف نهائي"
              onClick={() => onForceDelete(file)}
              className="size-9 rounded-xl bg-[#faebe9] dark:bg-rose-950/50 text-[#8c2a22] dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 cursor-pointer"
            >
              <Trash2 className="size-4" />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function TrashedSubfolderBranch({
  subfolder,
  canRestore,
  canForceDelete,
  onRestore,
  onForceDelete,
}: {
  subfolder: TrashedFolderItem;
  canRestore: boolean;
  canForceDelete: boolean;
  onRestore: (item: TrashedItem) => void;
  onForceDelete: (item: TrashedItem) => void;
}) {
  const childFiles = subfolder.files ?? [];
  const childFolders = subfolder.children ?? [];
  const filesCount = subfolder.trashed_files_count ?? childFiles.length;

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-border/80 bg-card px-3 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="size-8 rounded-lg bg-[#fbf7ef] dark:bg-amber-950/40 border border-amber-200/60 dark:border-amber-900/50 flex items-center justify-center text-[#8f6b24] dark:text-amber-400 shrink-0">
            <Folder className="size-4" />
          </div>

          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3 text-right">
            <span
              className="text-xs sm:text-sm font-bold text-foreground truncate"
              title={subfolder.name}
            >
              {subfolder.name}
            </span>
            <span className="text-[11px] font-bold text-muted-foreground shrink-0">
              {filesCount} {filesCount === 1 ? "ملف" : "ملفات"}
            </span>
          </div>
        </div>

        {(canRestore || canForceDelete) && (
          <div className="flex items-center gap-1.5 shrink-0">
            {canRestore && (
              <Button
                type="button"
                size="icon"
                title="استعادة المجلد الفرعي"
                onClick={() => onRestore(subfolder)}
                className="size-9 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground cursor-pointer"
              >
                <RotateCcw className="size-4" />
              </Button>
            )}
            {canForceDelete && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                title="حذف نهائي"
                onClick={() => onForceDelete(subfolder)}
                className="size-9 rounded-xl bg-[#faebe9] dark:bg-rose-950/50 text-[#8c2a22] dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 cursor-pointer"
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {(childFiles.length > 0 || childFolders.length > 0) && (
        <div className="mr-5 sm:mr-7 pr-3 border-r-2 border-[#e3e0d7] dark:border-border space-y-2">
          {childFolders.map((nestedFolder) => (
            <TrashedSubfolderBranch
              key={`nested-folder-${nestedFolder.id}`}
              subfolder={nestedFolder}
              canRestore={canRestore}
              canForceDelete={canForceDelete}
              onRestore={onRestore}
              onForceDelete={onForceDelete}
            />
          ))}
          {childFiles.map((nestedFile) => (
            <TrashedNestedFileRow
              key={`nested-file-${nestedFile.id}`}
              file={nestedFile}
              canRestore={canRestore}
              canForceDelete={canForceDelete}
              onRestore={onRestore}
              onForceDelete={onForceDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TrashedFolderInlineContents({
  folder,
}: TrashedFolderInlineContentsProps) {
  const [restoreTarget, setRestoreTarget] = useState<TrashedItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TrashedItem | null>(null);

  const canRestore = usePermission(ACTIONS.RECYCLE_BIN_RESTORE);
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);

  const { data, isPending, isError, refetch } = useTrashedFolderDetails(
    folder.id,
    true
  );

  const detailed = data?.data;
  const subfolders = detailed?.children ?? [];
  const directFiles = detailed?.files ?? [];

  return (
    <>
      <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-[#e3e0d7] dark:border-border/70 space-y-2.5 text-right">
        <p className="text-xs font-bold text-muted-foreground">
          محتويات المجلد — يمكنك استعادة أو حذف أي عنصر بشكل مستقل
        </p>

        {isPending ? (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-primary" />
            <span>جاري تحميل محتويات المجلد...</span>
          </div>
        ) : isError ? (
          <div className="py-4 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 px-3.5 text-xs">
            <span className="font-bold text-rose-600">
              تعذر جلب محتويات المجلد المحذوف.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="h-8 rounded-lg text-xs font-bold cursor-pointer"
            >
              إعادة المحاولة
            </Button>
          </div>
        ) : subfolders.length === 0 && directFiles.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">
            لا توجد ملفات أو مجلدات فرعية داخل هذا المجلد.
          </p>
        ) : (
          <div className="space-y-2">
            {subfolders.map((sub) => (
              <TrashedSubfolderBranch
                key={`sub-${sub.id}`}
                subfolder={sub}
                canRestore={canRestore}
                canForceDelete={canForceDelete}
                onRestore={setRestoreTarget}
                onForceDelete={setDeleteTarget}
              />
            ))}
            {directFiles.map((file) => (
              <TrashedNestedFileRow
                key={`file-${file.id}`}
                file={file}
                canRestore={canRestore}
                canForceDelete={canForceDelete}
                onRestore={setRestoreTarget}
                onForceDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      <RestoreItemDialog
        item={restoreTarget}
        open={Boolean(restoreTarget)}
        onOpenChange={(next) => !next && setRestoreTarget(null)}
      />

      <ForceDeleteItemDialog
        item={deleteTarget}
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => !next && setDeleteTarget(null)}
      />
    </>
  );
}
