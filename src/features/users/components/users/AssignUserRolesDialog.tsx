import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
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
import { SYSTEM_ROLES } from "@/constants/roles";
import { useAssignCustomPermissions } from "@/features/roles/hooks/useAssignCustomPermissions";
import { useGroupedPermissions } from "@/features/roles/hooks/useGroupedPermissions";
import { useRoles } from "@/features/roles/hooks/useRoles";
import { useSyncUserRoles } from "@/features/roles/hooks/useSyncUserRoles";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useUser } from "../../hooks/users/useUser";
import {
  UserPermissionsPanel,
  type UserPermissionAssignmentMode,
} from "./UserPermissionsPanel";
import type { BackendUser, PermissionGroup, RoleTemplate } from "@/types";

interface AssignUserRolesFormProps {
  targetUser: BackendUser;
  templates: RoleTemplate[];
  permissionGroups: PermissionGroup[];
  canViewRolesCatalog: boolean;
  isLoadingCatalog: boolean;
  onClose: () => void;
}

const AssignUserRolesForm = ({
  targetUser,
  templates,
  permissionGroups,
  canViewRolesCatalog,
  isLoadingCatalog,
  onClose,
}: AssignUserRolesFormProps) => {
  const existingRole = targetUser.roles?.[0];
  const initialMode: UserPermissionAssignmentMode =
    existingRole && existingRole.is_template === false ? "custom" : "template";

  const [mode, setMode] = useState<UserPermissionAssignmentMode>(initialMode);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(
    existingRole && existingRole.is_template !== false ? existingRole.id : null
  );
  const [customRoleName, setCustomRoleName] = useState(
    existingRole && existingRole.is_template === false
      ? existingRole.label || existingRole.name
      : `مخصص - ${targetUser.name}`
  );
  const [customPermissions, setCustomPermissions] = useState<string[]>(
    Array.isArray(existingRole?.permissions) ? existingRole.permissions : []
  );

  const { mutate: syncUserRoles, isPending: isSyncing } = useSyncUserRoles();
  const { mutate: assignCustom, isPending: isAssigningCustom } =
    useAssignCustomPermissions();

  const isBusy = isSyncing || isAssigningCustom;

  const handleSave = () => {
    if (mode === "template") {
      syncUserRoles(
        {
          userId: Number(targetUser.id),
          payload: {
            role_ids: selectedTemplateId !== null ? [selectedTemplateId] : [],
          },
        },
        {
          onSuccess: (response) => {
            toast.success(response.message || "تم تحديث صلاحيات المستخدم بنجاح");
            onClose();
          },
          onError: (error: Error) => {
            toast.error(error.message || "تعذر تحديث صلاحيات المستخدم");
          },
        }
      );
      return;
    }

    if (customRoleName.trim().length < 2) {
      toast.error("اسم الدور المخصص يجب ألا يقل عن حرفين");
      return;
    }

    if (customPermissions.length === 0) {
      toast.error("يجب اختيار صلاحية واحدة على الأقل للمستخدم");
      return;
    }

    assignCustom(
      {
        user_id: Number(targetUser.id),
        role: customRoleName.trim(),
        permissions: customPermissions,
      },
      {
        onSuccess: (response) => {
          toast.success(
            response.message || "تم تخصيص الصلاحيات للمستخدم بنجاح"
          );
          onClose();
        },
        onError: (error: Error) => {
          toast.error(error.message || "تعذر تخصيص الصلاحيات");
        },
      }
    );
  };

  return (
    <div className="space-y-5 min-w-0">
      <UserPermissionsPanel
        mode={mode}
        onModeChange={setMode}
        templates={templates}
        permissionGroups={permissionGroups}
        selectedTemplateId={selectedTemplateId}
        onSelectTemplateId={setSelectedTemplateId}
        customRoleName={customRoleName}
        onCustomRoleNameChange={setCustomRoleName}
        customPermissions={customPermissions}
        onCustomPermissionsChange={setCustomPermissions}
        canViewRolesCatalog={canViewRolesCatalog}
        isLoadingCatalog={isLoadingCatalog}
        disabled={isBusy}
      />

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <Button
          type="button"
          disabled={isBusy || !canViewRolesCatalog}
          onClick={handleSave}
          className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 cursor-pointer"
        >
          {isBusy ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ShieldCheck className="size-4" />
          )}
          <span>حفظ الصلاحيات</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={isBusy}
          onClick={onClose}
          className="sm:w-[140px] h-11 rounded-xl border-border font-bold text-sm cursor-pointer"
        >
          إلغاء
        </Button>
      </div>
    </div>
  );
};

interface AssignUserRolesDialogProps {
  user: BackendUser;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignUserRolesDialog = ({
  user,
  open,
  onOpenChange,
}: AssignUserRolesDialogProps) => {
  const { user: currentUser } = useAuth();
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);
  const canViewRolesCatalog = usePermission(ACTIONS.ROLES_VIEW);

  const { data: userDetailData, isPending: isLoadingUser } = useUser(
    user.id,
    open && canAssignRoles
  );
  const { data: rolesData, isPending: isLoadingRoles } = useRoles(
    { per_page: 100, is_template: true },
    open && canAssignRoles && canViewRolesCatalog
  );
  const { data: permissionsData, isPending: isLoadingPermissions } =
    useGroupedPermissions(open && canAssignRoles && canViewRolesCatalog);

  const isTargetSuperAdmin = user.roles?.some(
    (role) => role.name === SYSTEM_ROLES.SUPER_ADMIN
  );
  const isSelf = String(user.id) === String(currentUser?.id);

  if (!canAssignRoles || isSelf || (isTargetSuperAdmin && !currentUser?.isSuperAdmin)) {
    return null;
  }

  const resolvedUser = userDetailData?.data ?? user;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[820px] p-6 sm:p-8 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                الأدوار والصلاحيات
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                حدّد المسمى الوظيفي أو الصلاحيات المخصصة لـ «{user.name}»
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isLoadingUser ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="size-7 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground font-bold">
              جاري جلب الصلاحيات الحالية للمستخدم...
            </p>
          </div>
        ) : (
          <AssignUserRolesForm
            key={`assign-roles-${resolvedUser.id}-${resolvedUser.updated_at ?? ""}`}
            targetUser={resolvedUser}
            templates={rolesData?.data ?? []}
            permissionGroups={permissionsData?.data ?? []}
            canViewRolesCatalog={canViewRolesCatalog}
            isLoadingCatalog={isLoadingRoles || isLoadingPermissions}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};
