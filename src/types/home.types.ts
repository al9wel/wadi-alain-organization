export interface HomeArchiveFilesStats {
  total_files: number;
  files: number;
  images: number;
  other_files: number;
}

export interface HomeActivityDayStat {
  day: string;
  date: string;
  total: number;
}

export interface HomeActivityWeeklyStats {
  week_start: string;
  week_end: string;
  week_total: number;
  days: HomeActivityDayStat[];
}

export interface HomeUsersComparing {
  active_users: number;
  inactive_users: number;
}

export interface HomeDepartmentStat {
  id: number;
  name: string;
  is_active: boolean;
  users_count: number;
  files_count: number;
}

export interface HomeRoleStat {
  id: number;
  name: string;
  label: string;
  is_template: boolean;
  users_count: number;
  permissions_count: number;
}

export interface HomeRolesStats {
  roles_count: number;
  templates_count: number;
  custom_roles_count: number;
  permissions_count: number;
  roles: HomeRoleStat[];
}

export interface HomeRecentActivityItem {
  id: number;
  module: string | null;
  event: string | null;
  description: string;
  subject: {
    type: string;
    id: number | string | null;
  } | null;
  causer: {
    type: string;
    id: number | string | null;
    name: string | null;
  } | null;
  changes: Record<string, unknown> | null;
  properties: Record<string, unknown> | null;
  created_at: string | null;
  time_ago: string | null;
}

/**
 * Overview statistics payload aligned 1:1 with GET /api/v1/home/stats.
 */
export interface HomeOverviewStats {
  archived_files_count: number;
  folders_count: number;
  active_departments_count: number;
  users_count: number;
  files_in_archive: HomeArchiveFilesStats;
  activitylog_weekly_stats: HomeActivityWeeklyStats;
  users_comparing: HomeUsersComparing;
  departments: HomeDepartmentStat[];
  roles_stats: HomeRolesStats;
  recent_activities: HomeRecentActivityItem[];
}
