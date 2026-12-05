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
import { useUpdateUser } from "@/features/users/hooks/users/useUpdateUser";
import { normalizeUser, type BackendUser } from "@/types";
import { ProfileForm } from "./ProfileForm";

interface EditProfileDialogProps {
  profile: BackendUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditProfileDialog = ({
  profile,
  open,
  onOpenChange,
}: EditProfileDialogProps) => {
  const { token, setUser } = useAuth();
  const { mutate: updateUser, isPending } = useUpdateUser();

  const handleUpdate = (formData: FormData) => {
    updateUser(
      { id: profile.id, data: formData },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث الملف الشخصي بنجاح");
          if (res.data) {
            setUser(normalizeUser(res.data), token);
          }
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث الملف الشخصي");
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
                تعديل الملف الشخصي
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                حدّث صورتك الشخصية وبيانات التواصل الخاصة بحسابك
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ProfileForm
          key={`${profile.id}-${profile.updated_at ?? ""}-${open ? "open" : "closed"}`}
          initialData={profile}
          onSubmit={handleUpdate}
          onCancel={() => onOpenChange(false)}
          isLoading={isPending}
        />
      </DialogContent>
    </Dialog>
  );
};
