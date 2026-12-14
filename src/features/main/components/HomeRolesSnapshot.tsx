import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import type { HomeRolesStats } from "@/types";

interface HomeRolesSnapshotProps {
  rolesStats: HomeRolesStats;
}

export function HomeRolesSnapshot({ rolesStats }: HomeRolesSnapshotProps) {
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);
  const roles = rolesStats.roles ?? [];
  const maxUsers = Math.max(1, ...roles.map((r) => r.users_count));

  return (
    <div
      className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5"
      dir="rtl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            الأدوار والصلاحيات
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            {rolesStats.roles_count} مسميات وظيفية · {rolesStats.permissions_count}{" "}
            صلاحية
          </p>
        </div>

        {canViewRoles && (
          <Link
            to={ROUTES.DASHBOARD.ROLES}
            className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline shrink-0"
          >
            <span>إدارة الصلاحيات</span>
            <ArrowLeft className="size-3.5" />
          </Link>
        )}
      </div>

      {roles.length === 0 ? (
        <div className="py-8 text-center text-xs font-bold text-muted-foreground">
          لا توجد أدوار وظيفية مضافة حالياً.
        </div>
      ) : (
        <div className="space-y-4">
          {roles.map((role) => {
            const pct =
              role.users_count > 0
                ? Math.max(6, Math.round((role.users_count / maxUsers) * 100))
                : 0;

            return (
              <div key={role.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
                  <span className="text-foreground truncate">
                    {role.label || role.name}
                  </span>
                  <span className="text-xs text-muted-foreground shrink-0">
                    {role.users_count}{" "}
                    {role.users_count === 1 ? "مستخدم" : "مستخدمين"}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-alt overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className="h-full rounded-full bg-primary transition-all"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
