import { ShieldPlus } from "lucide-react";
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
import { useCreateRoleTemplate } from "../hooks/useCreateRoleTemplate";
import { RoleForm } from "./RoleForm";
import type { CreateRoleTemplateRequest, PermissionGroup } from "@/types";

interface CreateRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permissionGroups: PermissionGroup[];
  onCreated?: (roleId: number) => void;
}

export const CreateRoleDialog = ({
  open,
  onOpenChange,
  permissionGroups,
  onCreated,
}: CreateRoleDialogProps) => {
  const canCreate = usePermission(ACTIONS.ROLES_CREATE);
  const { mutate: createTemplate, isPending } = useCreateRoleTemplate();

  if (!canCreate) return null;

  const handleSubmit = (payload: CreateRoleTemplateRequest) => {
    createTemplate(payload, {
      onSuccess: (response) => {
        toast.success(response.message || "تم إنشاء المسمى الوظيفي بنجاح");
        onOpenChange(false);
        if (response.data?.id && onCreated) {
          onCreated(response.data.id);
        }
      },
      onError: (error: Error) => {
        toast.error(error.message || "تعذر إنشاء المسمى الوظيفي");
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent
        className="sm:max-w-[820px] p-6 sm:p-8 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <ShieldPlus className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                إضافة مسمى وظيفي
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                أنشئ قالباً جديداً وحدّد الصلاحيات الممنوحة له
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <RoleForm
          key={open ? "create-role-open" : "create-role-closed"}
          permissionGroups={permissionGroups}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isLoading={isPending}
          submitLabel="+ إضافة المسمى"
        />
      </DialogContent>
    </Dialog>
  );
};
