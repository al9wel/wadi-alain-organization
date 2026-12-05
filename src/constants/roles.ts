/**
 * Built-in system role identifiers from backend SystemRole enum.
 * Custom roles and templates are fetched dynamically from the API.
 */
export const SYSTEM_ROLES = {
  SUPER_ADMIN: "super_admin",
} as const;

export type SystemRole = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES];
