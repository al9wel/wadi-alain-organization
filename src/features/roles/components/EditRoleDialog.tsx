import { Loader2, Shield } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useRole } from "../hooks/useRole";
import { useUpdateRole } from "../hooks/useUpdateRole";
import { RoleForm } from "./RoleForm";
import type {
  CreateRoleTemplateRequest,
  PermissionGroup,
  RoleTemplate,
} from "@/types";

interface EditRoleDialogProps {
  role: RoleTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permissionGroups: PermissionGroup[];
}

export const EditRoleDialog = ({
  role,
  open,
  onOpenChange,
  permissionGroups,
}: EditRoleDialogProps) => {
  const canUpdate = usePermission(ACTIONS.ROLES_UPDATE);
  const { data: roleDetailData, isPending: isLoadingDetail } = useRole(
    role?.id ?? null,
    open && Boolean(role)
  );
  const { mutate: updateRole, isPending: isUpdating } = useUpdateRole();

  if (!canUpdate || !role || role.is_system) return null;

  const fullRole = roleDetailData?.data ?? role;

  const handleSubmit = (payload: CreateRoleTemplateRequest) => {
    updateRole(
      { id: role.id, payload },
      {
        onSuccess: (response) => {
          toast.success(response.message || "تم تحديث المسمى الوظيفي بنجاح");
          onOpenChange(false);
        },
        onError: (error: Error) => {
          toast.error(error.message || "تعذر تحديث المسمى الوظيفي");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isUpdating && onOpenChange(next)}>
      <DialogContent
        className="sm:max-w-[820px] p-6 sm:p-8 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <Shield className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                تعديل المسمى الوظيفي
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                عدّل اسم «{role.label || role.name}» أو صلاحياته الممنوحة
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isLoadingDetail || !roleDetailData?.data ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="size-7 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground font-bold">
              جاري تحميل صلاحيات المسمى...
            </p>
          </div>
        ) : (
          <RoleForm
            key={`edit-role-${fullRole.id}-${fullRole.updated_at}`}
            initialData={fullRole}
            permissionGroups={permissionGroups}
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
            isLoading={isUpdating}
            submitLabel="حفظ التعديلات"
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
