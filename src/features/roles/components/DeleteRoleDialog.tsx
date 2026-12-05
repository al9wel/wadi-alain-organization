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
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useDeleteRole } from "../hooks/useDeleteRole";
import type { RoleTemplate } from "@/types";

interface DeleteRoleDialogProps {
  role: RoleTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export const DeleteRoleDialog = ({
  role,
  open,
  onOpenChange,
  onDeleted,
}: DeleteRoleDialogProps) => {
  const canDelete = usePermission(ACTIONS.ROLES_DELETE);
  const { mutate: deleteRole, isPending } = useDeleteRole();
  const [confirmRequiredCount, setConfirmRequiredCount] = useState<number | null>(
    null
  );

  if (!canDelete || !role || role.is_system) return null;

  const assignedCount = confirmRequiredCount ?? role.users_count ?? 0;
  const needsConfirmation = assignedCount > 0;

  const handleOpenChange = (next: boolean) => {
    if (isPending) return;
    if (!next) setConfirmRequiredCount(null);
    onOpenChange(next);
  };

  const handleConfirmDelete = () => {
    deleteRole(
      { id: role.id, confirm: needsConfirmation },
      {
        onSuccess: (response) => {
          toast.success(response.message || "تم حذف المسمى الوظيفي بنجاح");
          setConfirmRequiredCount(null);
          onOpenChange(false);
          onDeleted?.();
        },
        onError: (error: unknown) => {
          if (axios.isAxiosError(error) && error.response?.status === 409) {
            const count = Number(
              error.response.data?.errors?.users_count ?? 1
            );
            setConfirmRequiredCount(count);
            toast.warning(error.message);
            return;
          }
          const msg =
            error instanceof Error ? error.message : "تعذر حذف المسمى الوظيفي";
          toast.error(msg);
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
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive shrink-0">
              <Trash2 className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl font-extrabold text-foreground">
                حذف المسمى الوظيفي
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                هل أنت متأكد من حذف «{role.label || role.name}»؟
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {needsConfirmation && (
          <div className="rounded-2xl border border-amber-300/70 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-right">
            <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs leading-relaxed">
              <p className="font-extrabold text-foreground">
                يوجد {assignedCount} مستخدم مرتبط بهذا المسمى الوظيفي
              </p>
              <p className="text-muted-foreground">
                سيؤدي تأكيد الحذف إلى إزالة هذا المسمى وفك ارتباطه عن المستخدمين المرتبطين به تلقائياً.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handleConfirmDelete}
            className="flex-1 h-11 rounded-xl font-bold text-sm gap-2 cursor-pointer"
          >
            {isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            <span>
              {needsConfirmation ? "تأكيد الحذف وفك الارتباط" : "حذف المسمى"}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => handleOpenChange(false)}
            className="sm:w-[140px] h-11 rounded-xl font-bold text-sm cursor-pointer"
          >
            إلغاء
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
