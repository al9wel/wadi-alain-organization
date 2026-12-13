/**
 * Centralized Route Map for Wadi Al-Ain System.
 */
export const ROUTES = {
  PUBLIC: {
    ROOT: "/",
    AUTH: "/auth",
    FORGOT_PASSWORD: "/auth/forgot-password",
    CHANGE_PASSWORD: "/auth/change-password",
    PASSWORD_CHANGED: "/auth/password-changed",
    UNAUTHORIZED: "/unauthorized",
  },
  DASHBOARD: {
    ROOT: "/dashboard",
    ARCHIVE: "/dashboard/archive",
    ARCHIVE_UPLOAD: "/dashboard/archive/upload",
    ARCHIVE_SHARES: "/dashboard/archive/shares",
    RECYCLE_BIN: "/dashboard/recycle-bin",
    ARCHIVE_FOLDER: (folderId: number | string) =>
      `/dashboard/archive/folders/${folderId}`,
    DEPARTMENTS: "/dashboard/departments",
    ROLES: "/dashboard/roles",
    USERS: "/dashboard/users",
    USER_ATTACHMENTS: "/dashboard/users/attachments",
    ACTIVITY_LOGS: "/dashboard/activity-logs",
    PROFILE: "/dashboard/profile",
    PROFILE_EDIT: "/dashboard/profile/edit",
    SETTINGS: "/dashboard/settings",
  },
} as const;
