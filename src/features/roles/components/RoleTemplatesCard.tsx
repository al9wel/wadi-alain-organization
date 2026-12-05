import {
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Users as UsersIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { RoleTemplate } from "@/types";
import { cn } from "@/lib/utils";

interface RoleTemplatesCardProps {
  roles: RoleTemplate[];
  selectedRole: RoleTemplate | null;
  onSelectRole: (roleId: number) => void;
  showCustomRoles: boolean;
  onToggleCustomRoles: (showCustom: boolean) => void;
  templatesCount: number;
  customRolesCount: number;
  onOpenCreate: () => void;
  onOpenEdit: (role: RoleTemplate) => void;
  onOpenDelete: (role: RoleTemplate) => void;
  onOpenAssignUsers: (role: RoleTemplate) => void;
}

export const RoleTemplatesCard = ({
  roles,
  selectedRole,
  onSelectRole,
  showCustomRoles,
  onToggleCustomRoles,
  templatesCount,
  customRolesCount,
  onOpenCreate,
  onOpenEdit,
  onOpenDelete,
  onOpenAssignUsers,
}: RoleTemplatesCardProps) => {
  const { user } = useAuth();
  const canCreate = usePermission(ACTIONS.ROLES_CREATE);
  const canUpdate = usePermission(ACTIONS.ROLES_UPDATE);
  const canDelete = usePermission(ACTIONS.ROLES_DELETE);
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);

  const canManageSelectedRoleUsers =
    Boolean(selectedRole) &&
    Boolean(selectedRole?.is_template) &&
    canAssignRoles &&
    (!selectedRole?.is_system || Boolean(user?.isSuperAdmin));

  return (
    <Card className="border-border rounded-3xl shadow-xs overflow-hidden">
      <CardContent className="p-5 sm:p-6 space-y-5 text-right">
        {/* Card Header + Optional Template/Custom Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-foreground">
                {showCustomRoles ? "الأدوار المخصصة" : "المسميات الوظيفية"}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-alt border border-border text-xs font-bold text-secondary-foreground">
                {showCustomRoles ? customRolesCount : templatesCount}
              </span>
            </div>
            <p className="text-xs font-bold text-muted-foreground">
              اختر مسمى لعرض صلاحياته أو تعديلها أو ربط المستخدمين به
            </p>
          </div>

          {customRolesCount > 0 && (
            <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt border border-border self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onToggleCustomRoles(false)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                  !showCustomRoles
                    ? "bg-card text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                القوالب ({templatesCount})
              </button>
              <button
                type="button"
                onClick={() => onToggleCustomRoles(true)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                  showCustomRoles
                    ? "bg-card text-primary shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                أدوار مخصصة ({customRolesCount})
              </button>
            </div>
          )}
        </div>

        {/* Roles Chips List */}
        <div className="flex flex-wrap items-center gap-2.5">
          {roles.map((role) => {
            const isSelected = selectedRole?.id === role.id;
            const title = role.label?.trim() || role.name;

            return (
              <button
                key={role.id}
                type="button"
                onClick={() => onSelectRole(role.id)}
                className={cn(
                  "inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-sm font-bold transition-colors cursor-pointer",
                  isSelected
                    ? "bg-primary border-primary text-primary-foreground shadow-xs"
                    : "bg-surface border-border text-foreground hover:bg-secondary/60"
                )}
              >
                <ShieldCheck
                  className={cn(
                    "size-4 shrink-0",
                    isSelected ? "text-primary-foreground" : "text-[#ad822b]"
                  )}
                />
                <span>{title}</span>
                {role.is_system && (
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-extrabold",
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-secondary text-primary"
                    )}
                  >
                    نظامي
                  </span>
                )}
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-full text-xs font-bold",
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-surface-alt text-muted-foreground"
                  )}
                >
                  {role.users_count ?? 0}
                </span>
              </button>
            );
          })}

          {canCreate && !showCustomRoles && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-dashed border-primary/50 bg-surface text-sm font-bold text-primary hover:bg-primary/5 transition-colors cursor-pointer"
            >
              <Plus className="size-4" />
              <span>إضافة مسمى وظيفي</span>
            </button>
          )}
        </div>

        {/* Contextual Selected Role Info & Actions Bar */}
        {selectedRole && (
          <div className="rounded-2xl bg-surface-alt border border-border/80 p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="space-y-1 text-right min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-foreground">
                {selectedRole.users_count ?? 0} مستخدم مرتبط بـ «
                {selectedRole.label || selectedRole.name}»
              </p>
              <p className="text-xs font-bold text-muted-foreground">
                {selectedRole.description?.trim() ||
                  "يُسند المسمى الوظيفي للمستخدم ليحدّد ما يستطيع عرضه وإدارته في النظام"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {canManageSelectedRoleUsers && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenAssignUsers(selectedRole)}
                  className="h-9 px-3.5 rounded-xl border-border bg-card font-bold text-xs gap-1.5 cursor-pointer"
                >
                  <UsersIcon className="size-3.5 text-primary" />
                  <span>إدارة المستخدمين</span>
                </Button>
              )}

              {canUpdate && !selectedRole.is_system && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenEdit(selectedRole)}
                  className="h-9 px-3.5 rounded-xl border-border bg-card font-bold text-xs gap-1.5 cursor-pointer"
                >
                  <Pencil className="size-3.5 text-primary" />
                  <span>تعديل</span>
                </Button>
              )}

              {canDelete && !selectedRole.is_system && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenDelete(selectedRole)}
                  className="h-9 px-3.5 rounded-xl border-destructive/30 bg-card text-destructive hover:bg-destructive/10 font-bold text-xs gap-1.5 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                  <span>حذف</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
