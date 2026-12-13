import { useState } from "react";
import axios from "axios";
import { AlertTriangle, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import type { TrashedItem } from "@/types";
import { useRestoreFiles } from "../hooks/useRestoreFiles";
import { useRestoreFolders } from "../hooks/useRestoreFolders";

interface RestoreItemDialogProps {
  item: TrashedItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RestoreItemDialog({
  item,
  open,
  onOpenChange,
}: RestoreItemDialogProps) {
  const [includeContents, setIncludeContents] = useState(true);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);

  const { mutate: restoreFolders, isPending: isRestoringFolder } =
    useRestoreFolders();
  const { mutate: restoreFiles, isPending: isRestoringFile } =
    useRestoreFiles();

  const isPending = isRestoringFolder || isRestoringFile;

  const itemName =
    item?.item_type === "folder" ? item.name : item?.original_name ?? "";

  const handleOpenChange = (next: boolean) => {
    if (isPending) return;
    if (!next) {
      setConflictMessage(null);
      setIncludeContents(true);
    }
    onOpenChange(next);
  };

  const handleRestore = (onConflict: "fail" | "rename") => {
    if (!item) return;

    const handleError = (err: Error) => {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        const code = err.response.data?.errors?.code;
        if (code === "DUPLICATE_FOLDER_NAME" || code === "DUPLICATE_FILE_NAME") {
          setConflictMessage(
            err.response.data?.message ||
              "يوجد عنصر نشط بنفس الاسم في المسار الأصلي بالفعل."
          );
          return;
        }
      }
      toast.error(err.message || "تعذرت عملية الاستعادة");
    };

    if (item.item_type === "folder") {
      restoreFolders(
        {
          folder_ids: [item.id],
          include_contents: includeContents,
          on_conflict: onConflict,
        },
        {
          onSuccess: (res) => {
            toast.success(res.message || "تمت استعادة المجلد بنجاح");
            handleOpenChange(false);
          },
          onError: handleError,
        }
      );
      return;
    }

    restoreFiles(
      {
        file_ids: [item.id],
        on_conflict: onConflict,
      },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تمت استعادة الملف بنجاح");
          handleOpenChange(false);
        },
        onError: handleError,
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
            <div className="size-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
              <RotateCcw className="size-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                {item?.item_type === "folder"
                  ? "استعادة المجلد"
                  : "استعادة الملف"}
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
          {conflictMessage ? (
            <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-2.5">
              <AlertTriangle className="size-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs leading-relaxed">
                <p className="font-extrabold text-amber-900 dark:text-amber-200">
                  {conflictMessage}
                </p>
                <p className="text-amber-800/90 dark:text-amber-300/90">
                  يمكنك الاستعادة مع إعادة تسمية العنصر تلقائياً حتى لا يتعارض مع
                  العنصر الموجود حالياً.
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-surface-alt/50 p-4 text-xs sm:text-sm text-muted-foreground leading-relaxed space-y-1.5">
              <p>
                سيتم إرجاع{" "}
                <span className="font-extrabold text-foreground [overflow-wrap:anywhere]">
                  «{itemName}»
                </span>{" "}
                إلى مساره الأصلي في الأرشيف الإلكتروني.
              </p>
              {item?.original_path && (
                <p className="text-[11px] font-bold text-primary/90 truncate">
                  المسار الأصلي: {item.original_path}
                </p>
              )}
            </div>
          )}

          {item?.item_type === "folder" && !conflictMessage && (
            <div className="rounded-2xl border border-border bg-card p-3.5 flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-foreground">
                  استعادة كامل محتويات المجلد
                </p>
                <p className="text-[11px] text-muted-foreground">
                  استعادة المجلدات الفرعية والملفات التي حُذفت معه تلقائياً
                </p>
              </div>
              <Switch
                checked={includeContents}
                disabled={isPending}
                onCheckedChange={setIncludeContents}
              />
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

            {conflictMessage ? (
              <Button
                type="button"
                disabled={isPending}
                onClick={() => handleRestore("rename")}
                className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin ml-2" />
                    <span>جاري الاستعادة...</span>
                  </>
                ) : (
                  <span>استعادة مع إعادة التسمية</span>
                )}
              </Button>
            ) : (
              <Button
                type="button"
                disabled={isPending}
                onClick={() => handleRestore("fail")}
                className="h-10 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin ml-2" />
                    <span>جاري الاستعادة...</span>
                  </>
                ) : (
                  <span>تأكيد الاستعادة</span>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
