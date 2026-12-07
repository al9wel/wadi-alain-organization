import { User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useUpdateUser } from "../../hooks/users/useUpdateUser";
import { useUpdateUserDepartmentStatus } from "../../hooks/users/useUpdateUserDepartmentStatus";
import { UserForm } from "./UserForm";
import { normalizeUser, type BackendUser } from "@/types";

interface EditUserDialogProps {
  user: BackendUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditUserDialog = ({ user, open, onOpenChange }: EditUserDialogProps) => {
  const { user: sessionUser, token, setUser } = useAuth();
  const { mutateAsync: updateUserAsync, isPending: isUpdating } = useUpdateUser();
  const { mutateAsync: updateDeptStatusAsync, isPending: isUpdatingDept } =
    useUpdateUserDepartmentStatus();

  const isBusy = isUpdating || isUpdatingDept;

  const handleUpdate = async (
    formData: FormData,
    inactiveNewDepartmentIds?: number[]
  ) => {
    try {
      const res = await updateUserAsync({ id: user.id, data: formData });
      let latestUser = res.data;

      if (inactiveNewDepartmentIds && inactiveNewDepartmentIds.length > 0) {
        for (const departmentId of inactiveNewDepartmentIds) {
          const deptRes = await updateDeptStatusAsync({
            user_id: Number(user.id),
            department_id: departmentId,
            active: false,
          });
          if (deptRes.data) {
            latestUser = deptRes.data;
          }
        }
      }

      toast.success(res.message || "تم تحديث بيانات المستخدم بنجاح");
      if (latestUser && String(latestUser.id) === String(sessionUser?.id)) {
        setUser(normalizeUser(latestUser), token);
      }
      onOpenChange(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "تعذر تحديث بيانات المستخدم";
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isBusy && onOpenChange(next)}>
      <DialogContent
        className="sm:max-w-[660px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <UserIcon className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                تعديل بيانات المستخدم
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                تحديث البيانات الأساسية والصورة الشخصية والأقسام المنتمي إليها المستخدم
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <UserForm
          key={`${user.id}-${user.updated_at ?? ""}-${open ? "open" : "closed"}`}
          initialData={user}
          onSubmit={handleUpdate}
          onCancel={() => onOpenChange(false)}
          isLoading={isBusy}
        />
      </DialogContent>
    </Dialog>
  );
};
