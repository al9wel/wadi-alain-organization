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
  ARCHIVE_DELETE_FOLDERS: "archive.delete-folders",
  ARCHIVE_UPDATE_FILES: "archive.update-files",
  ARCHIVE_UPLOAD_FILES: "archive.upload-files",
  ARCHIVE_DELETE_FILES: "archive.delete-files",

  // Recycle Bin
  RECYCLE_BIN_VIEW: "recycle-bin.view",
  RECYCLE_BIN_RESTORE: "recycle-bin.restore",
  RECYCLE_BIN_FORCE_DELETE: "recycle-bin.force-delete",

  // Shared Links
  SHARED_LINKS_VIEW: "shared-links.view",
  SHARED_LINKS_CREATE: "shared-links.create",
  SHARED_LINKS_UPDATE: "shared-links.update",
  SHARED_LINKS_REVOKE: "shared-links.revoke",

  // Backups
  BACKUPS_CREATE: "backups.create",
  BACKUPS_RESTORE: "backups.restore",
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
  [ACTIONS.ARCHIVE_DELETE_FOLDERS]: "حذف مجلدات الأرشيف",
  [ACTIONS.ARCHIVE_UPDATE_FILES]: "تعديل ونقل ملفات الأرشيف",
  [ACTIONS.ARCHIVE_UPLOAD_FILES]: "رفع ملفات الأرشيف",
  [ACTIONS.ARCHIVE_DELETE_FILES]: "حذف ملفات الأرشيف",
  [ACTIONS.RECYCLE_BIN_VIEW]: "عرض سلة المحذوفات",
  [ACTIONS.RECYCLE_BIN_RESTORE]: "استعادة المحذوفات",
  [ACTIONS.RECYCLE_BIN_FORCE_DELETE]: "الحذف النهائي من سلة المحذوفات",
  [ACTIONS.SHARED_LINKS_VIEW]: "عرض جميع روابط المشاركة",
  [ACTIONS.SHARED_LINKS_CREATE]: "إنشاء رابط مشاركة",
  [ACTIONS.SHARED_LINKS_UPDATE]: "تعديل روابط المشاركة",
  [ACTIONS.SHARED_LINKS_REVOKE]: "إلغاء روابط المشاركة",
  [ACTIONS.BACKUPS_CREATE]: "إنشاء نسخة احتياطية",
  [ACTIONS.BACKUPS_RESTORE]: "استعادة نسخة احتياطية",
} as const;
