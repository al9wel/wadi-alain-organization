/**
 * Real granular system permissions aligned 1:1 with backend SystemPermission enum.
 */
export const ACTIONS = {
  // Users
  USERS_VIEW: "users.view",
  USERS_CREATE: "users.create",
  USERS_UPDATE: "users.update",
  USERS_ACTIVATE: "users.activate",
  USERS_DEACTIVATE: "users.deactivate",
  USERS_VIEW_STATS: "users.view-stats",

  // User Attachments
  USER_ATTACHMENTS_VIEW: "user-attachments.view",
  USER_ATTACHMENTS_CREATE: "user-attachments.create",
  USER_ATTACHMENTS_UPDATE: "user-attachments.update",
  USER_ATTACHMENTS_DELETE: "user-attachments.delete",

  // Departments
  DEPARTMENTS_VIEW: "departments.view",
  DEPARTMENTS_CREATE: "departments.create",
  DEPARTMENTS_UPDATE: "departments.update",
  DEPARTMENTS_ACTIVATE: "departments.activate",
  DEPARTMENTS_DEACTIVATE: "departments.deactivate",
  DEPARTMENTS_VIEW_STATS: "departments.view-stats",

  // Activity Logs
  ACTIVITY_LOGS_VIEW: "activity-logs.view",
  ACTIVITY_LOGS_VIEW_STATS: "activity-logs.view-stats",

  // Roles & Permissions
  ROLES_VIEW: "roles.view",
  ROLES_CREATE: "roles.create",
  ROLES_UPDATE: "roles.update",
  ROLES_DELETE: "roles.delete",
  USERS_ASSIGN_ROLES: "users.assign-roles",

  // Settings
  SETTINGS_VIEW: "settings.view",
  SETTINGS_UPDATE: "settings.update",

  // Archive
  ARCHIVE_VIEW: "archive.view",
  ARCHIVE_CREATE_FOLDERS: "archive.create-folders",
  ARCHIVE_UPDATE_FOLDERS: "archive.update-folders",
  ARCHIVE_UPLOAD_FILES: "archive.upload-files",
} as const;

export type Action = (typeof ACTIONS)[keyof typeof ACTIONS];

export const PERMISSION_LABELS: Record<Action, string> = {
  [ACTIONS.USERS_VIEW]: "عرض المستخدمين",
  [ACTIONS.USERS_CREATE]: "إضافة مستخدم",
  [ACTIONS.USERS_UPDATE]: "تعديل مستخدم",
  [ACTIONS.USERS_ACTIVATE]: "تفعيل مستخدم",
  [ACTIONS.USERS_DEACTIVATE]: "إيقاف مستخدم",
  [ACTIONS.USERS_VIEW_STATS]: "عرض إحصائيات المستخدمين",
  [ACTIONS.USER_ATTACHMENTS_VIEW]: "عرض مرفقات المستخدمين",
  [ACTIONS.USER_ATTACHMENTS_CREATE]: "إضافة مرفق مستخدم",
  [ACTIONS.USER_ATTACHMENTS_UPDATE]: "تعديل مرفق مستخدم",
  [ACTIONS.USER_ATTACHMENTS_DELETE]: "حذف مرفق مستخدم",
  [ACTIONS.DEPARTMENTS_VIEW]: "عرض الأقسام",
  [ACTIONS.DEPARTMENTS_CREATE]: "إضافة قسم",
  [ACTIONS.DEPARTMENTS_UPDATE]: "تعديل قسم",
  [ACTIONS.DEPARTMENTS_ACTIVATE]: "تفعيل قسم",
  [ACTIONS.DEPARTMENTS_DEACTIVATE]: "إيقاف قسم",
  [ACTIONS.DEPARTMENTS_VIEW_STATS]: "عرض إحصائيات الأقسام",
  [ACTIONS.ACTIVITY_LOGS_VIEW]: "عرض سجل النشاطات",
  [ACTIONS.ACTIVITY_LOGS_VIEW_STATS]: "عرض إحصائيات سجل النشاطات",
  [ACTIONS.ROLES_VIEW]: "عرض الأدوار والصلاحيات",
  [ACTIONS.ROLES_CREATE]: "إضافة قالب صلاحيات",
  [ACTIONS.ROLES_UPDATE]: "تعديل دور أو قالب صلاحيات",
  [ACTIONS.ROLES_DELETE]: "حذف دور أو قالب صلاحيات",
  [ACTIONS.USERS_ASSIGN_ROLES]: "إسناد وتعديل صلاحيات المستخدمين",
  [ACTIONS.SETTINGS_VIEW]: "عرض الإعدادات",
  [ACTIONS.SETTINGS_UPDATE]: "تعديل الإعدادات",
  [ACTIONS.ARCHIVE_VIEW]: "عرض الأرشيف والمجلدات والملفات",
  [ACTIONS.ARCHIVE_CREATE_FOLDERS]: "إنشاء مجلدات الأرشيف",
  [ACTIONS.ARCHIVE_UPDATE_FOLDERS]: "تعديل ونقل مجلدات الأرشيف",
  [ACTIONS.ARCHIVE_UPLOAD_FILES]: "رفع ملفات الأرشيف",
} as const;
