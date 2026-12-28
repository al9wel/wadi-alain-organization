import { useState } from "react";
import axios from "axios";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  ArchiveFile,
  ArchiveFolder,
  FolderHasContentsErrorData,
} from "@/types";
import { useDeleteArchiveFiles } from "../hooks/useDeleteArchiveFiles";
import { useDeleteArchiveFolders } from "../hooks/useDeleteArchiveFolders";

export type DeleteArchiveTarget =
  | { type: "folder"; item: ArchiveFolder }
  | { type: "file"; item: ArchiveFile }
  | { type: "files"; items: ArchiveFile[] };

interface DeleteArchiveItemDialogProps {
  target: DeleteArchiveTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

interface NonEmptyWarning {
  targetFolderId: number;
  message: string;
  subfoldersCount: number;
  filesCount: number;
}

export function DeleteArchiveItemDialog({
  target,
  open,
  onOpenChange,
  onSuccess,
}: DeleteArchiveItemDialogProps) {
  const [nonEmptyWarning, setNonEmptyWarning] =
    useState<NonEmptyWarning | null>(null);

  const { mutate: deleteFolders, isPending: isDeletingFolder } =
    useDeleteArchiveFolders();
  const { mutate: deleteFiles, isPending: isDeletingFile } =
    useDeleteArchiveFiles();

  const isPending = isDeletingFolder || isDeletingFile;

  const activeWarning =
    target?.type === "folder" &&
    nonEmptyWarning?.targetFolderId === target.item.id
      ? nonEmptyWarning
      : null;

  const handleOpenChange = (next: boolean) => {
    if (isPending) return;
    if (!next) setNonEmptyWarning(null);
    onOpenChange(next);
  };

  const itemName =
    target?.type === "folder"
      ? target.item.name
      : target?.type === "file"
        ? target.item.original_name
        : target?.type === "files"
          ? `${target.items.length} ملفات محددة`
          : undefined;

  const handleConfirmDelete = () => {
    if (!target) return;

    if (target.type === "file") {
      deleteFiles(
        { file_ids: [target.item.id] },
        {
          onSuccess: (res) => {
            toast.success(
              res.message || "تم نقل الملف إلى سلة المحذوفات بنجاح"
            );
            onSuccess?.();
            handleOpenChange(false);
          },
          onError: (err: Error) => {
            toast.error(err.message || "تعذر حذف الملف");
          },
        }
      );
      return;
    }

    if (target.type === "files") {
      deleteFiles(
        { file_ids: target.items.map((item) => item.id) },
        {
          onSuccess: (res) => {
            toast.success(
              res.message ||
                `تم نقل ${target.items.length} ملفات إلى سلة المحذوفات بنجاح`
            );
            onSuccess?.();
            handleOpenChange(false);
          },
          onError: (err: Error) => {
            toast.error(err.message || "تعذر حذف الملفات المحددة");
          },
        }
      );
      return;
    }

    const folderId = target.item.id;
    const isSecondConfirmation = Boolean(activeWarning);

    deleteFolders(
      { folder_ids: [folderId], confirm: isSecondConfirmation },
      {
        onSuccess: (res) => {
          toast.success(
            res.message || "تم نقل المجلد إلى سلة المحذوفات بنجاح"
          );
          setNonEmptyWarning(null);
          onSuccess?.();
          onOpenChange(false);
        },
        onError: (err: Error) => {
          if (axios.isAxiosError(err)) {
            const errorPayload = err.response?.data?.errors as
              | Partial<FolderHasContentsErrorData>
              | undefined;
            if (
              err.response?.status === 409 &&
              errorPayload?.code === "FOLDER_HAS_CONTENTS" &&
              errorPayload.requires_confirmation
            ) {
              setNonEmptyWarning({
                targetFolderId: folderId,
                message:
                  err.response?.data?.message ||
                  "هذا المجلد غير فارغ؛ يرجى تأكيد الحذف مع كامل محتوياته.",
                subfoldersCount: Number(errorPayload.subfolders_count ?? 0),
                filesCount: Number(errorPayload.files_count ?? 0),
              });
              return;
            }
          }
          toast.error(err.message || "تعذر حذف المجلد");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[500px] p-6 sm:p-7 rounded-3xl overflow-x-hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              {activeWarning ? (
                <AlertTriangle className="size-6" />
              ) : (
                <Trash2 className="size-5" />
              )}
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                {activeWarning
                  ? "تأكيد حذف مجلد غير فارغ"
                  : target?.type === "folder"
                    ? "حذف المجلد"
                    : target?.type === "files"
                      ? "حذف الملفات المحددة"
                      : "حذف الملف"}
              </DialogTitle>
              <DialogDescription
                className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                title={itemName}
              >
                {itemName}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-1 min-w-0 text-right">
          {activeWarning ? (
            <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 space-y-2">
              <p className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200 leading-relaxed">
                {activeWarning.message}
              </p>
              <div className="flex items-center flex-wrap gap-2 pt-1 text-[11px] font-bold">
                {activeWarning.subfoldersCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-amber-300/60 text-amber-800 dark:text-amber-300">
                    {activeWarning.subfoldersCount} مجلد فرعي
                  </span>
                )}
                {activeWarning.filesCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/30 border border-amber-300/60 text-amber-800 dark:text-amber-300">
                    {activeWarning.filesCount} ملف
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface-alt/50 p-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              هل أنت متأكد من نقل{" "}
              <span className="font-extrabold text-foreground [overflow-wrap:anywhere]">
                {target?.type === "files"
                  ? `${target.items.length} ملفات`
                  : `«${itemName}»`}
              </span>{" "}
              إلى سلة المحذوفات؟ سيتم أيضاً إلغاء أي روابط مشاركة نشطة مرتبطة{" "}
              {target?.type === "files" ? "بها" : "به"} تلقائياً.
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => handleOpenChange(false)}
              className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
            >
              إلغاء
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleConfirmDelete}
              className="h-10 px-6 rounded-xl font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin ml-2" />
                  <span>جاري الحذف...</span>
                </>
              ) : activeWarning ? (
                <span>تأكيد الحذف مع كامل المحتويات</span>
              ) : (
                <span>نقل إلى سلة المحذوفات</span>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
