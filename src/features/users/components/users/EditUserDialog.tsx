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
import { UserForm } from "./UserForm";
import { normalizeUser, type BackendUser } from "@/types";

interface EditUserDialogProps {
  user: BackendUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditUserDialog = ({ user, open, onOpenChange }: EditUserDialogProps) => {
  const { user: sessionUser, token, setUser } = useAuth();
  const { mutate: updateUser, isPending } = useUpdateUser();

  const handleUpdate = (formData: FormData) => {
    updateUser(
      { id: user.id, data: formData },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث بيانات المستخدم بنجاح");
          if (res.data && String(res.data.id) === String(sessionUser?.id)) {
            setUser(normalizeUser(res.data), token);
          }
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث بيانات المستخدم");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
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
          isLoading={isPending}
        />
      </DialogContent>
    </Dialog>
  );
};
