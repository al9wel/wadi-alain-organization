import { ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { PermissionGroup, RoleTemplate } from "@/types";
import { cn } from "@/lib/utils";

const GROUP_DESCRIPTIONS: Record<string, string> = {
  users: "العمليات التي يمكن منحها للمسميات الوظيفية على مستوى المستخدمين",
  user_attachments: "العمليات المتاحة لإدارة وملفات ومرفقات المستخدمين",
  departments: "العمليات التي يمكن منحها للمسميات الوظيفية على مستوى الأقسام",
  activity_logs: "العمليات المتعلقة بمراقبة سجل النشاطات وإحصائيات النظام",
  roles: "العمليات الخاصة بإدارة الأدوار والقوالب وإسناد الصلاحيات",
  settings: "العمليات الخاصة بعرض وتحديث إعدادات النظام",
  archive: "العمليات التي يمكن منحها للمسميات الوظيفية على مستوى الأرشيف",
  recycle_bin: "العمليات الخاصة باستعادة أو حذف العناصر نهائياً من سلة المحذوفات",
  shared_links: "العمليات الخاصة بإنشاء وإدارة وإلغاء روابط مشاركة الملفات والمجلدات",
  backups: "العمليات الخاصة بإنشاء واستعادة النسخ الاحتياطية للنظام",
};

interface PermissionGroupsListProps {
  groups: PermissionGroup[];
  selectedRole: RoleTemplate | null;
  highlightedPermissions: string[];
  isLoadingRoleDetail?: boolean;
}

export const PermissionGroupsList = ({
  groups,
  selectedRole,
  highlightedPermissions,
  isLoadingRoleDetail = false,
}: PermissionGroupsListProps) => {
  const hasSelectedRole = Boolean(selectedRole) && !isLoadingRoleDetail;

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const grantedCount = group.permissions.filter((perm) =>
          highlightedPermissions.includes(perm.name)
        ).length;

        const groupLabel = group.label || group.group;
        const description =
          GROUP_DESCRIPTIONS[group.group] ??
          `العمليات المتاحة ضمن وحدة ${groupLabel}`;

        return (
          <Card
            key={group.group}
            className="border-border rounded-3xl shadow-xs overflow-hidden"
          >
            <CardContent className="p-5 sm:p-6 space-y-4 text-right">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                    {groupLabel}
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-alt border border-border text-xs font-bold text-secondary-foreground">
                    {hasSelectedRole
                      ? `${grantedCount}/${group.permissions.length}`
                      : group.permissions.length}
                  </span>
                </div>
                <p className="text-xs font-bold text-muted-foreground">
                  {description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {group.permissions.map((permission) => {
                  const isGranted =
                    hasSelectedRole &&
                    highlightedPermissions.includes(permission.name);

                  return (
                    <div
                      key={permission.id}
                      className={cn(
                        "inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs sm:text-sm font-bold transition-colors",
                        !hasSelectedRole &&
                          "bg-surface border-border text-foreground",
                        hasSelectedRole &&
                          isGranted &&
                          "bg-primary/8 border-primary/50 text-primary",
                        hasSelectedRole &&
                          !isGranted &&
                          "bg-surface border-border text-muted-foreground opacity-55"
                      )}
                    >
                      <ShieldCheck
                        className={cn(
                          "size-4 shrink-0",
                          isGranted ? "text-primary" : "text-[#ad822b]"
                        )}
                      />
                      <span>{permission.label}</span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
