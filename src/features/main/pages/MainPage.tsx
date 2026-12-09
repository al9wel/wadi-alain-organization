import { Link } from "react-router-dom";
import {
  Activity,
  Building,
  FolderArchive,
  History,
  Info,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { ACTIONS, PERMISSION_LABELS, type Action } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function MainPage() {
  const { user } = useAuth();

  const canViewArchive = usePermission(ACTIONS.ARCHIVE_VIEW);
  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);
  const canViewUsers = usePermission(ACTIONS.USERS_VIEW);
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);
  const canViewActivityLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  const quickModules = [
    {
      title: "الأرشيف الإلكتروني",
      description: "تصفح المجلدات ورفع وأرشفة وثائق المؤسسة",
      path: ROUTES.DASHBOARD.ARCHIVE,
      icon: FolderArchive,
      visible: canViewArchive,
    },
    {
      title: "إدارة الأقسام",
      description: "عرض وتنظيم الأقسام الإدارية والموظفين",
      path: ROUTES.DASHBOARD.DEPARTMENTS,
      icon: Building,
      visible: canViewDepartments,
    },
    {
      title: "الأدوار والصلاحيات",
      description: "إنشاء قوالب الصلاحيات وتوزيعها على المستخدمين",
      path: ROUTES.DASHBOARD.ROLES,
      icon: ShieldCheck,
      visible: canViewRoles,
    },
    {
      title: "إدارة المستخدمين",
      description: "حسابات الموظفين، الأقسام، والملحقات",
      path: ROUTES.DASHBOARD.USERS,
      icon: Users,
      visible: canViewUsers || canViewAttachments,
    },
    {
      title: "سجل النشاط",
      description: "متابعة العمليات والتغييرات في المنظومة",
      path: ROUTES.DASHBOARD.ACTIVITY_LOGS,
      icon: History,
      visible: canViewActivityLogs,
    },
  ].filter((item) => item.visible);

  const userPermissions = Array.isArray(user?.permissions) ? user.permissions : [];
  const hasNoAssignedPermissions = !user?.isSuperAdmin && userPermissions.length === 0;

  return (
    <div className="space-y-6 sm:space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            لوحة التحكم الرئيسية
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            مرحباً بك، <span className="font-bold text-foreground">{user?.name}</span> —{" "}
            {user?.roleLabel || "بدون دور وظيفي"}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-secondary text-primary font-bold text-xs self-start sm:self-auto border border-border">
          <Activity className="size-4" />
          <span>حالة المنظومة: متصل ونشط</span>
        </div>
      </div>

      {/* Empty Permissions State Notice */}
      {hasNoAssignedPermissions && (
        <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 rounded-2xl shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-start gap-3 text-right">
            <div className="size-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Info className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-foreground">
                لم يتم تعيين صلاحيات لوحدات النظام لحسابك بعد
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                حسابك نشط ويمكنك عرض الصفحة الرئيسية وإدارة ملفك الشخصي وإعدادات المظهر. للوصول إلى الأقسام أو المستخدمين أو السجلات، تواصل مع مدير النظام لإسناد المسمى الوظيفي المناسب.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Permitted Quick Access Modules */}
      {quickModules.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.path} to={mod.path} className="group block">
                <Card className="border-border rounded-2xl shadow-xs h-full transition-colors group-hover:border-primary/40">
                  <CardContent className="p-5 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-right min-w-0">
                      <p className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors">
                        {mod.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                    <div className="size-11 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                      <Icon className="size-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Real Session Role & Permissions Overview */}
      <Card className="border-border rounded-2xl shadow-xs">
        <CardHeader className="p-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">
                ملخص الدور الوظيفي والصلاحيات الحالية
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                المستخدم الحالي: <span className="font-bold text-foreground">{user?.name}</span> (
                {user?.roleLabel || "بدون دور وظيفي"}) — الأقسام:{" "}
                <span className="font-bold text-foreground">{user?.department || "بدون قسم"}</span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {user?.isSuperAdmin ? (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary">
              مدير النظام الأعلى (Super Admin) — جميع صلاحيات المنظومة مفعّلة بالكامل.
            </div>
          ) : userPermissions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {userPermissions.map((perm) => (
                <span
                  key={perm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-secondary/40 text-xs font-bold text-foreground"
                >
                  <ShieldCheck className="size-3.5 text-primary shrink-0" />
                  <span>{PERMISSION_LABELS[perm as Action] ?? perm}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground font-medium">
              لا توجد صلاحيات مفعلة في هذه الجلسة حتى الآن.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
