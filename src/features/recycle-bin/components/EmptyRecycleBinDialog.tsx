import { useState } from "react";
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
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useEmptyRecycleBin } from "../hooks/useEmptyRecycleBin";

interface EmptyRecycleBinDialogProps {
  totalCount: number;
}

export function EmptyRecycleBinDialog({
  totalCount,
}: EmptyRecycleBinDialogProps) {
  const [open, setOpen] = useState(false);
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);
  const { mutate: emptyBin, isPending } = useEmptyRecycleBin();

  if (!canForceDelete) return null;

  const handleEmpty = () => {
    emptyBin(undefined, {
      onSuccess: (res) => {
        toast.success(res.message || "تم تفريغ سلة المحذوفات بنجاح");
        setOpen(false);
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر تفريغ سلة المحذوفات");
      },
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        disabled={totalCount === 0}
        onClick={() => setOpen(true)}
        className="h-11 px-5 rounded-2xl font-bold text-xs sm:text-sm gap-2 shadow-sm cursor-pointer shrink-0"
      >
        <Trash2 className="size-4" />
        <span>تفريغ سلة المحذوفات</span>
      </Button>

      <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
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
                  تفريغ سلة المحذوفات بالكامل
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  سيتم حذف جميع العناصر ({totalCount}) نهائياً
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-1 text-right">
            <div className="rounded-2xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/25 p-4 text-xs sm:text-sm text-rose-900 dark:text-rose-200 leading-relaxed">
              هذا الإجراء سيقوم بحذف جميع المجلدات والملفات المتاحة في نطاقك داخل
              سلة المحذوفات نهائياً من قاعدة البيانات وAWS S3، ولا يمكن التراجع
              عنه.
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setOpen(false)}
                className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={handleEmpty}
                className="h-10 px-6 rounded-xl font-bold text-xs sm:text-sm cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin ml-2" />
                    <span>جاري التفريغ...</span>
                  </>
                ) : (
                  <span>تأكيد التفريغ النهائي</span>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
