import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function DashboardNavbar() {
  const { user } = useAuth();
  const location = useLocation();

  const getPageTitle = () => {
    if (location.pathname === ROUTES.DASHBOARD.SETTINGS) {
      return "الإعدادات";
    }
    if (location.pathname === ROUTES.DASHBOARD.PROFILE_EDIT) {
      return "تعديل الملف الشخصي";
    }
    if (location.pathname === ROUTES.DASHBOARD.PROFILE) {
      return "الملف الشخصي";
    }
    if (location.pathname === ROUTES.DASHBOARD.USER_ATTACHMENTS) {
      return "ملحقات المستخدمين";
    }
    if (location.pathname.startsWith(ROUTES.DASHBOARD.USERS)) {
      return "المستخدمون";
    }
    if (location.pathname === ROUTES.DASHBOARD.ACTIVITY_LOGS) {
      return "سجل النشاط";
    }
    if (location.pathname === ROUTES.DASHBOARD.ARCHIVE_UPLOAD) {
      return "رفع وأرشفة ملفات";
    }
    if (location.pathname === ROUTES.DASHBOARD.ARCHIVE_SHARES) {
      return "روابط المشاركة";
    }
    if (location.pathname === ROUTES.DASHBOARD.RECYCLE_BIN) {
      return "سلة المحذوفات";
    }
    if (location.pathname.startsWith(ROUTES.DASHBOARD.ARCHIVE)) {
      return "الأرشيف الإلكتروني";
    }
    if (location.pathname === ROUTES.DASHBOARD.DEPARTMENTS) {
      return "الأقسام";
    }
    if (location.pathname === ROUTES.DASHBOARD.ROLES) {
      return "الأدوار والصلاحيات";
    }
    return "لوحة التحكم الرئيسية";
  };

  return (
    <header className="fixed top-0 left-0 right-0 md:right-[var(--sidebar-width)] z-30 flex h-[72px] items-center justify-between border-b border-border bg-card/95 px-4 sm:px-6 backdrop-blur-md transition-colors" dir="rtl">
      <div className="flex items-center gap-3">
        {/* Official shadcn Sidebar Trigger on mobile */}
        <SidebarTrigger className="md:hidden" />

        <div>
          <h2 className="font-extrabold text-foreground text-base sm:text-lg leading-tight">
            {getPageTitle()}
          </h2>
          <p className="hidden sm:block text-[11px] text-muted-foreground">
            منظومة إدارة الأرشيف والمشاريع الرقمية
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Theme Toggle */}
        <ThemeToggle />

        {/* User Chip */}
        <Link
          to={ROUTES.DASHBOARD.PROFILE}
          className="flex items-center gap-2.5 rounded-full py-1 pr-1.5 pl-1.5 sm:pl-3.5 bg-surface-alt/70 hover:bg-secondary/80 border border-border/80 hover:border-[#020066]/40 dark:hover:border-[#f2be1a]/50 transition-all"
        >
          <UserAvatar
            src={user?.image}
            name={user?.name}
            showStatusDot
            className="size-9"
            fallbackClassName="text-xs"
          />
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-extrabold text-foreground truncate max-w-[120px] leading-tight">
              {user?.name || "موظف النظام"}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground truncate max-w-[120px] leading-tight mt-0.5">
              {user?.department || user?.roleLabel || "بدون دور وظيفي"}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
