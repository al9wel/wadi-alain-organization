import { Link, useNavigate } from "react-router-dom";
import { Check, ChevronLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useUpdateUser } from "@/features/users/hooks/users/useUpdateUser";
import ErrorState from "@/app/pages/ErrorState";
import { normalizeUser } from "@/types";
import { useProfile } from "../hooks/useProfile";
import { ProfileForm } from "../components/ProfileForm";
import { ProfilePasswordCard } from "../components/ProfilePasswordCard";

const PROFILE_FORM_ID = "profile-edit-form";

export const EditProfilePage = () => {
  const navigate = useNavigate();
  const { token, setUser } = useAuth();
  const canEditProfile = usePermission(ACTIONS.USERS_UPDATE);
  const { data, isPending, isError, refetch } = useProfile();
  const { mutate: updateUser, isPending: isSaving } = useUpdateUser();

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (isPending || !data?.data) {
    return (
      <div className="flex flex-col h-[340px] items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-muted-foreground animate-pulse text-sm">
          جاري جلب بيانات الملف الشخصي...
        </p>
      </div>
    );
  }

  const profile = data.data;

  const handleUpdate = (formData: FormData) => {
    updateUser(
      { id: profile.id, data: formData },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث الملف الشخصي بنجاح");
          if (res.data) {
            setUser(normalizeUser(res.data), token);
          }
          navigate(ROUTES.DASHBOARD.PROFILE);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث الملف الشخصي");
        },
      }
    );
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8" dir="rtl">
      {/* Page Header matching Figma (243:12825) & File Archive UpdateUser pattern */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الحساب
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <Link
              to={ROUTES.DASHBOARD.PROFILE}
              className="hover:text-primary transition-colors"
            >
              الملف الشخصي
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">تعديل</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            تعديل الملف الشخصي
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            حدّث بياناتك الشخصية أو صورتك أو قم بتغيير كلمة المرور الخاصة بحسابك
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
          <Button
            type="button"
            variant="outline"
            disabled={isSaving}
            onClick={() => navigate(ROUTES.DASHBOARD.PROFILE)}
            className="h-11 px-5 rounded-2xl border-border bg-card font-bold text-xs sm:text-sm cursor-pointer"
          >
            إلغاء
          </Button>

          {canEditProfile && (
            <Button
              type="submit"
              form={PROFILE_FORM_ID}
              disabled={isSaving}
              className="h-11 px-5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs flex items-center gap-2 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Check className="size-4" />
                  <span>حفظ التغييرات</span>
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Card 1 (Avatar) + Card 2 (Personal Information) */}
      <ProfileForm
        key={`${profile.id}-${profile.updated_at ?? ""}`}
        formId={PROFILE_FORM_ID}
        initialData={profile}
        onSubmit={handleUpdate}
        isLoading={isSaving}
        readOnly={!canEditProfile}
      />

      {/* Card 3: Change Password (available to every active authenticated user) */}
      <ProfilePasswordCard />
    </div>
  );
};
