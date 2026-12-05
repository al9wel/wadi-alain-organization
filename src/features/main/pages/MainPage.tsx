import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Building,
  History,
  Info,
  Paperclip,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useHasAnyPermission, usePermission } from "@/hooks/usePermission";
import { useUiSettings } from "@/hooks/useUiSettings";
import { ACTIONS, PERMISSION_LABELS, type Action } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function MainPage() {
  const { user } = useAuth();
  const { showUserAttachments, setShowUserAttachments } = useUiSettings();

  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);
  const canViewUsers = usePermission(ACTIONS.USERS_VIEW);
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);
  const canViewActivityLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);
  const canManageAttachmentsToggle = useHasAnyPermission([
    ACTIONS.USERS_VIEW,
    ACTIONS.USER_ATTACHMENTS_VIEW,
  ]);

  const handleToggleAttachments = (checked: boolean) => {
    setShowUserAttachments(checked);
    toast.success(
      checked
        ? "تم تفعيل تبويب ملحقات المستخدمين وإتاحته في صفحة المستخدمين"
        : "تم إخفاء تبويب ملحقات المستخدمين وتعطيل الوصول إليه"
    );
  };

  const quickModules = [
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

      {/* Empty Permissions State Notice (for users with no roles/permissions yet) */}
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

      {/* User Attachments Tab Toggle Bar (visible when user has Users/Attachments access) */}
      {canManageAttachmentsToggle && (
        <Card className="border-border rounded-2xl shadow-xs overflow-hidden">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 text-right">
              <div
                className={cn(
                  "size-11 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                  showUserAttachments
                    ? "bg-primary/10 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <Paperclip className="size-5" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center flex-wrap gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-foreground">
                    تبويب ملحقات المستخدمين (User Attachments)
                  </h2>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold",
                      showUserAttachments
                        ? "bg-[#e8f5ee] dark:bg-emerald-950/40 text-[#1b7a4b] dark:text-emerald-400"
                        : "bg-[#fcebea] dark:bg-red-950/40 text-[#c23b2b] dark:text-red-400"
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        showUserAttachments
                          ? "bg-[#1b7a4b] dark:bg-emerald-400"
                          : "bg-[#c23b2b] dark:bg-red-400"
                      )}
                    />
                    {showUserAttachments ? "مفعّل" : "مقفل"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {showUserAttachments
                    ? "تبويب الملحقات ظاهر حالياً داخل صفحة المستخدمين ويمكن الانتقال إليه وإدارة المرفقات."
                    : "تبويب الملحقات مخفي حالياً ولا يمكن الوصول إليه؛ يظهر قسم المستخدمين فقط."}
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-3 self-end sm:self-auto shrink-0">
              {showUserAttachments && canViewAttachments && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="h-10 px-3.5 rounded-xl border-border font-bold text-xs gap-1.5"
                >
                  <Link to={ROUTES.DASHBOARD.USER_ATTACHMENTS}>
                    <span>فتح الملحقات</span>
                    <ArrowLeft className="size-3.5" />
                  </Link>
                </Button>
              )}

              <div
                className={cn(
                  "h-10 px-3.5 rounded-xl flex items-center gap-3 select-none transition-colors border",
                  showUserAttachments
                    ? "bg-[#e8f5ee] dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-900/50"
                    : "bg-[#fcebea] dark:bg-red-950/30 border-red-200/80 dark:border-red-900/50"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-extrabold min-w-[40px] text-center",
                    showUserAttachments
                      ? "text-[#1b7a4b] dark:text-emerald-400"
                      : "text-[#c23b2b] dark:text-red-400"
                  )}
                >
                  {showUserAttachments ? "مفعّل" : "مقفل"}
                </span>
                <Switch
                  checked={showUserAttachments}
                  onCheckedChange={handleToggleAttachments}
                  aria-label="تفعيل أو إخفاء تبويب ملحقات المستخدمين"
                />
              </div>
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
