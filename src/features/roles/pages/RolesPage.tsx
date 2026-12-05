import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import { Unauthorized } from "@/app/pages/Unauthorized";
import ErrorState from "@/app/pages/ErrorState";
import { useGroupedPermissions } from "../hooks/useGroupedPermissions";
import { useRole } from "../hooks/useRole";
import { useRoleStats } from "../hooks/useRoleStats";
import { useRoles } from "../hooks/useRoles";
import { RoleTemplatesCard } from "../components/RoleTemplatesCard";
import { PermissionGroupsList } from "../components/PermissionGroupsList";
import { CreateRoleDialog } from "../components/CreateRoleDialog";
import { EditRoleDialog } from "../components/EditRoleDialog";
import { DeleteRoleDialog } from "../components/DeleteRoleDialog";
import { AssignRoleUsersDialog } from "../components/AssignRoleUsersDialog";
import type { RoleTemplate } from "@/types";

export function RolesPage() {
  const canView = usePermission(ACTIONS.ROLES_VIEW);
  const canCreate = usePermission(ACTIONS.ROLES_CREATE);

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [showCustomRoles, setShowCustomRoles] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [roleToEdit, setRoleToEdit] = useState<RoleTemplate | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<RoleTemplate | null>(null);
  const [roleToAssignUsers, setRoleToAssignUsers] =
    useState<RoleTemplate | null>(null);

  const {
    data: rolesData,
    isPending: isLoadingRoles,
    isError: isRolesError,
    refetch: refetchRoles,
  } = useRoles({ per_page: 100, is_template: !showCustomRoles }, canView);

  const {
    data: permissionsData,
    isPending: isLoadingPermissions,
    isError: isPermissionsError,
    refetch: refetchPermissions,
  } = useGroupedPermissions(canView);

  const { data: statsData } = useRoleStats(canView);

  const roles = rolesData?.data ?? [];
  const activeRole =
    roles.find((role) => role.id === selectedRoleId) ?? roles[0] ?? null;

  const { data: activeRoleDetailData, isPending: isLoadingRoleDetail } =
    useRole(activeRole?.id ?? null, canView && Boolean(activeRole));

  if (!canView) {
    return (
      <Unauthorized message="عذراً، ليس لديك صلاحية عرض الأدوار والصلاحيات (roles.view)." />
    );
  }

  if (isRolesError || isPermissionsError) {
    return (
      <ErrorState
        onRetry={() => {
          refetchRoles();
          refetchPermissions();
        }}
      />
    );
  }

  if (isLoadingRoles || isLoadingPermissions) {
    return (
      <div className="flex flex-col h-[340px] items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-muted-foreground animate-pulse text-sm">
          جاري تحميل الأدوار والصلاحيات...
        </p>
      </div>
    );
  }

  const permissionGroups = permissionsData?.data ?? [];
  const stats = statsData?.data;
  const highlightedPermissions =
    activeRoleDetailData?.data?.permissions?.map((perm) => perm.name) ?? [];

  const handleToggleCustomRoles = (showCustom: boolean) => {
    setShowCustomRoles(showCustom);
    setSelectedRoleId(null);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto" dir="rtl">
      {/* Page Header matching Figma (1:2763) */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5 text-right">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الإدارة
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">
              الأدوار والصلاحيات
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            الأدوار والصلاحيات
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground font-bold">
            إدارة المسميات الوظيفية وتحديد صلاحيات الوصول وإسنادها للمستخدمين
          </p>
        </div>

        {canCreate && (
          <Button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="h-11 px-5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs flex items-center gap-2 shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="size-4" />
            <span>إضافة مسمى وظيفي</span>
          </Button>
        )}
      </div>

      {/* Roles / Templates Card */}
      <RoleTemplatesCard
        roles={roles}
        selectedRole={activeRole}
        onSelectRole={setSelectedRoleId}
        showCustomRoles={showCustomRoles}
        onToggleCustomRoles={handleToggleCustomRoles}
        templatesCount={stats?.templates_count ?? roles.length}
        customRolesCount={stats?.custom_roles_count ?? 0}
        onOpenCreate={() => setIsCreateOpen(true)}
        onOpenEdit={setRoleToEdit}
        onOpenDelete={setRoleToDelete}
        onOpenAssignUsers={setRoleToAssignUsers}
      />

      {/* Permission Groups Cards */}
      <PermissionGroupsList
        groups={permissionGroups}
        selectedRole={activeRole}
        highlightedPermissions={highlightedPermissions}
        isLoadingRoleDetail={Boolean(activeRole) && isLoadingRoleDetail}
      />

      {/* Dialogs */}
      <CreateRoleDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        permissionGroups={permissionGroups}
        onCreated={(newRoleId) => {
          setShowCustomRoles(false);
          setSelectedRoleId(newRoleId);
        }}
      />

      <EditRoleDialog
        role={roleToEdit}
        open={Boolean(roleToEdit)}
        onOpenChange={(open) => !open && setRoleToEdit(null)}
        permissionGroups={permissionGroups}
      />

      <DeleteRoleDialog
        role={roleToDelete}
        open={Boolean(roleToDelete)}
        onOpenChange={(open) => !open && setRoleToDelete(null)}
        onDeleted={() => {
          if (roleToDelete && selectedRoleId === roleToDelete.id) {
            setSelectedRoleId(null);
          }
        }}
      />

      <AssignRoleUsersDialog
        role={roleToAssignUsers}
        open={Boolean(roleToAssignUsers)}
        onOpenChange={(open) => !open && setRoleToAssignUsers(null)}
      />
    </div>
  );
}
