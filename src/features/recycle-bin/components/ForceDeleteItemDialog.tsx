import { AlertTriangle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { TrashedItem } from "@/types";
import { useForceDeleteFiles } from "../hooks/useForceDeleteFiles";
import { useForceDeleteFolders } from "../hooks/useForceDeleteFolders";

interface ForceDeleteItemDialogProps {
  item: TrashedItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ForceDeleteItemDialog({
  item,
  open,
  onOpenChange,
}: ForceDeleteItemDialogProps) {
  const { mutate: forceDeleteFolders, isPending: isDeletingFolder } =
    useForceDeleteFolders();
  const { mutate: forceDeleteFiles, isPending: isDeletingFile } =
    useForceDeleteFiles();

  const isPending = isDeletingFolder || isDeletingFile;

  const itemName =
    item?.item_type === "folder" ? item.name : item?.original_name ?? "";

  const handleConfirm = () => {
    if (!item) return;

    if (item.item_type === "folder") {
      forceDeleteFolders(
        { folder_ids: [item.id] },
        {
          onSuccess: (res) => {
            toast.success(
              res.message || "تم الحذف النهائي للمجلد ومحتوياته بنجاح"
            );
            onOpenChange(false);
          },
          onError: (err: Error) => {
            toast.error(err.message || "تعذر الحذف النهائي للمجلد");
          },
        }
      );
      return;
    }

    forceDeleteFiles(
      { file_ids: [item.id] },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم الحذف النهائي للملف بنجاح");
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر الحذف النهائي للملف");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent
        className="sm:max-w-[500px] p-6 sm:p-7 rounded-3xl overflow-x-hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <AlertTriangle className="size-6" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                حذف نهائي لا يمكن التراجع عنه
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
          <div className="rounded-2xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/25 p-4 text-xs sm:text-sm text-rose-900 dark:text-rose-200 leading-relaxed">
            سيتم حذف{" "}
            <span className="font-extrabold [overflow-wrap:anywhere]">
              «{itemName}»
            </span>{" "}
            {item?.item_type === "folder" ? "وكامل محتوياته " : ""}نهائياً من
            قاعدة البيانات ومن التخزين السحابي AWS S3، ولا يمكن استعادته بعد ذلك.
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
              className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
            >
              إلغاء
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleConfirm}
              className="h-10 px-6 rounded-xl font-bold text-xs sm:text-sm cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin ml-2" />
                  <span>جاري الحذف النهائي...</span>
                </>
              ) : (
                <span>حذف نهائي</span>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
