import { Loader2 } from "lucide-react";
import ErrorState from "@/app/pages/ErrorState";
import { useHomeStats } from "../hooks/useHomeStats";
import { HomeWelcomeBanner } from "../components/HomeWelcomeBanner";
import { HomeKpiCards } from "../components/HomeKpiCards";
import { HomeWeeklyActivityChart } from "../components/HomeWeeklyActivityChart";
import { HomeFilesDonutChart } from "../components/HomeFilesDonutChart";
import { HomeUsersStatusGauge } from "../components/HomeUsersStatusGauge";
import { HomeDepartmentsOverview } from "../components/HomeDepartmentsOverview";
import { HomeRolesSnapshot } from "../components/HomeRolesSnapshot";
import { HomeRecentActivity } from "../components/HomeRecentActivity";

export function MainPage() {
  const { data, isPending, isError, refetch } = useHomeStats();

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const stats = data?.data;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-8" dir="rtl">
      <HomeWelcomeBanner />

      {isPending || !stats ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="size-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse text-sm">
            جاري تحميل إحصائيات لوحة التحكم...
          </p>
        </div>
      ) : (
        <>
          <HomeKpiCards stats={stats} />

          {/* Charts Row A matching Figma (139:11961) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <HomeFilesDonutChart filesStats={stats.files_in_archive} />
            </div>
            <div className="lg:col-span-5">
              <HomeWeeklyActivityChart
                weeklyStats={stats.activitylog_weekly_stats}
              />
            </div>
          </div>

          {/* Charts Row B matching Figma (139:12056) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <HomeDepartmentsOverview departments={stats.departments} />
            </div>
            <div className="lg:col-span-5">
              <HomeUsersStatusGauge usersComparing={stats.users_comparing} />
            </div>
          </div>

          {/* Roles Snapshot matching Figma (139:12123) */}
          <HomeRolesSnapshot rolesStats={stats.roles_stats} />

          {/* Recent Activity matching Figma (139:12259) */}
          <HomeRecentActivity activities={stats.recent_activities} />
        </>
      )}
    </div>
  );
}
