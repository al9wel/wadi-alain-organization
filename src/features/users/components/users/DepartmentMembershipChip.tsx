import { Building2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { ACTIONS } from "@/constants/permissions";
import { SYSTEM_ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useUpdateUserDepartmentStatus } from "../../hooks/users/useUpdateUserDepartmentStatus";
import type { BackendUser, UserDepartment } from "@/types";
import { cn } from "@/lib/utils";

interface DepartmentMembershipChipProps {
  user: BackendUser;
  department: UserDepartment;
  isPrimaryChip?: boolean;
}

export const DepartmentMembershipChip = ({
  user,
  department,
  isPrimaryChip = false,
}: DepartmentMembershipChipProps) => {
  const { user: currentUser } = useAuth();
  const canActivate = usePermission(ACTIONS.USERS_ACTIVATE);
  const canDeactivate = usePermission(ACTIONS.USERS_DEACTIVATE);
  const { mutate: updateStatus, isPending } = useUpdateUserDepartmentStatus();

  const targetIsSuperAdmin = Boolean(
    user.roles?.some((role) => role.name === SYSTEM_ROLES.SUPER_ADMIN)
  );
  const isProtectedTarget = targetIsSuperAdmin && !currentUser?.isSuperAdmin;
  const isSelf = String(user.id) === String(currentUser?.id);

  const isMembershipActive =
    user.is_active && department.is_active && department.user_is_active;

  const canToggle =
    department.is_active &&
    !isSelf &&
    !isProtectedTarget &&
    (department.user_is_active ? canDeactivate : canActivate);

  const handleToggle = (nextActive: boolean) => {
    updateStatus(
      {
        user_id: Number(user.id),
        department_id: Number(department.id),
        active: nextActive,
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              (nextActive
                ? `تم تفعيل عضوية المستخدم في ${department.name}`
                : `تم إيقاف عضوية المستخدم في ${department.name}`)
          );
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث حالة المستخدم داخل القسم");
        },
      }
    );
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all",
        isMembershipActive
          ? isPrimaryChip
            ? "bg-[#f2f2f7] dark:bg-[#2a2a30] text-[#020066] dark:text-white"
            : "bg-[#f7f7fa] dark:bg-muted/40 text-[#4b4d68] dark:text-white/90"
          : "bg-muted/50 text-muted-foreground",
        isPending && "opacity-75"
      )}
    >
      {isPending ? (
        <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" />
      ) : (
        <Building2
          className={cn(
            "size-3.5 shrink-0",
            isMembershipActive
              ? isPrimaryChip
                ? "text-[#020066] dark:text-[#f2be1a]"
                : "text-[#cd9933] dark:text-[#f5c62c]"
              : "text-muted-foreground/70"
          )}
        />
      )}
      <span>{department.name}</span>

      {isPending ? (
        <span className="text-[10px] opacity-80">(جاري التحديث...)</span>
      ) : !department.is_active ? (
        <span className="text-[10px] opacity-80">(القسم موقوف)</span>
      ) : !department.user_is_active ? (
        <span className="text-[10px] opacity-80">(موقوف)</span>
      ) : null}

      {canToggle && (
        <Switch
          checked={department.user_is_active}
          disabled={isPending}
          onCheckedChange={handleToggle}
          aria-label={
            department.user_is_active
              ? `إيقاف ${user.name} في قسم ${department.name}`
              : `تفعيل ${user.name} في قسم ${department.name}`
          }
          className="scale-75 origin-center -my-1 -ml-1 cursor-pointer"
        />
      )}
    </span>
  );
};
