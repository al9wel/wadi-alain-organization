import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { normalizeUser } from "@/types";
import { DashboardSideBar } from "./DashboardSideBar";
import { DashboardNavbar } from "./DashboardNavbar";

export function DashboardLayout() {
  const { user, token, setUser } = useAuth();
  const { data: profileData } = useProfile();
  // Sync password_min_length into Zustand for users with SETTINGS_VIEW permission
  useSettings();

  useEffect(() => {
    const backendUser = profileData?.data;
    if (!backendUser) return;

    const nextUser = normalizeUser(backendUser);
    const hasChanged =
      !user ||
      user.name !== nextUser.name ||
      user.phone !== nextUser.phone ||
      user.email !== nextUser.email ||
      user.image !== nextUser.image ||
      user.department !== nextUser.department ||
      user.roleLabel !== nextUser.roleLabel ||
      user.isSuperAdmin !== nextUser.isSuperAdmin ||
      user.isActive !== nextUser.isActive ||
      JSON.stringify(user.departments ?? []) !== JSON.stringify(nextUser.departments) ||
      JSON.stringify(user.roles ?? []) !== JSON.stringify(nextUser.roles) ||
      JSON.stringify(user.permissions ?? []) !== JSON.stringify(nextUser.permissions);

    if (hasChanged) {
      setUser(nextUser, token);
    }
  }, [profileData?.data, setUser, token, user]);

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen w-full bg-background text-foreground transition-colors" dir="rtl">
        {/* Official shadcn/ui Sidebar */}
        <DashboardSideBar />

        {/* Main Content Area */}
        <SidebarInset>
          <DashboardNavbar />
          <div className="flex-1 mt-[72px] p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            <Outlet />
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
