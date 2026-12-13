import { Link, NavLink } from "react-router-dom";
import {
  Home,
  FolderArchive,
  Trash2,
  Building,
  ShieldCheck,
  Users,
  History,
  Settings,
  User as UserIcon,
  LogOut,
  Loader2,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { UserAvatar } from "@/components/common/UserAvatar";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import logoImg from "@/assets/logo.png";

interface NavItemConfig {
  title: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

interface NavGroup {
  groupTitle: string;
  items: NavItemConfig[];
}

export function DashboardSideBar() {
  const { user } = useAuth();
  const logoutMutation = useLogout();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleNavClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const navGroups: NavGroup[] = [
    {
      groupTitle: "القائمة الرئيسية",
      items: [
        {
          title: "الرئيسية",
          path: ROUTES.DASHBOARD.ROOT,
          icon: Home,
          end: true,
        },
        {
          title: "الأرشيف",
          path: ROUTES.DASHBOARD.ARCHIVE,
          icon: FolderArchive,
        },
        {
          title: "سلة المحذوفات",
          path: ROUTES.DASHBOARD.RECYCLE_BIN,
          icon: Trash2,
        },
        {
          title: "الأقسام",
          path: ROUTES.DASHBOARD.DEPARTMENTS,
          icon: Building,
        },
        {
          title: "الصلاحيات والأدوار",
          path: ROUTES.DASHBOARD.ROLES,
          icon: ShieldCheck,
        },
      ],
    },
    {
      groupTitle: "الإدارة والنظام",
      items: [
        {
          title: "المستخدمون",
          path: ROUTES.DASHBOARD.USERS,
          icon: Users,
        },
        {
          title: "سجل النشاط",
          path: ROUTES.DASHBOARD.ACTIVITY_LOGS,
          icon: History,
        },
        {
          title: "الإعدادات",
          path: ROUTES.DASHBOARD.SETTINGS,
          icon: Settings,
          end: false,
        },
      ],
    },
    {
      groupTitle: "الحساب",
      items: [
        {
          title: "الملف الشخصي",
          path: ROUTES.DASHBOARD.PROFILE,
          icon: UserIcon,
        },
      ],
    },
  ];

  return (
    <Sidebar side="right" collapsible="offcanvas" className="bg-card border-l border-border" dir="rtl">
      {/* Brand Header */}
      <SidebarHeader className="h-[72px] shrink-0 justify-center border-b border-border px-4 py-0">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-surface dark:bg-white border border-border dark:border-[#f2be1a]/30 flex items-center justify-center p-1 shadow-xs shrink-0">
            <img
              src={logoImg}
              alt="شعار المؤسسة"
              className="size-full object-contain"
            />
          </div>
          <div className="flex flex-col gap-1 text-right">
            <span className="font-extrabold text-[15px] text-foreground leading-tight">
              مؤسسة وادي العين
            </span>
            <span className="font-bold text-xs text-[#8f6b24] dark:text-[#f5c62c] leading-tight">
              نظام الأرشفة والتنمية
            </span>
          </div>
        </div>
      </SidebarHeader>

      {/* Navigation Content */}
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.groupTitle}>
            <SidebarGroupLabel>{group.groupTitle}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <NavLink
                        to={item.path}
                        end={item.end}
                        onClick={handleNavClick}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[15px] font-bold transition-colors w-full ${isActive
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`
                        }
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="size-[18px] shrink-0" />
                          <span>{item.title}</span>
                        </div>
                      </NavLink>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      {/* User Profile & Logout Footer */}
      <SidebarFooter className="border-t border-border p-3.5 space-y-2.5 bg-card">
        <Link
          to={ROUTES.DASHBOARD.PROFILE}
          onClick={handleNavClick}
          className="flex items-center gap-3 p-2 rounded-2xl bg-surface-alt/60 hover:bg-secondary/70 border border-border/70 hover:border-[#020066]/40 dark:hover:border-[#f2be1a]/50 transition-all"
        >
          <UserAvatar
            src={user?.image}
            name={user?.name}
            showStatusDot
            className="size-10"
            fallbackClassName="text-sm"
          />
          <div className="truncate flex-1 text-right">
            <p className="text-sm font-extrabold text-foreground truncate">
              {user?.name || "موظف النظام"}
            </p>
            <p className="text-[11px] text-muted-foreground font-bold truncate">
              {user?.department || user?.roleLabel || "بدون دور وظيفي"}
            </p>
          </div>
        </Link>

        <Button
          variant="outline"
          size="sm"
          disabled={logoutMutation.isPending}
          className="w-full justify-center gap-2 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold rounded-xl cursor-pointer"
          onClick={handleLogout}
        >
          {logoutMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <LogOut className="size-4" />
          )}
          <span>تسجيل الخروج</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
