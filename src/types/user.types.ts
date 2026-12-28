import { SYSTEM_ROLES } from "@/constants/roles";

/**
 * Department membership returned inside BackendUser.departments
 * from Laravel UserResource (pivot: departments_users).
 */
export interface UserDepartment {
  id: number;
  name: string;
  is_active: boolean;
  user_is_active: boolean;
}

export interface BackendUserRole {
  id: number;
  name: string;
  label: string | null;
  is_system?: boolean;
  is_template?: boolean;
  permissions?: string[] | null;
}

/**
 * Normalized user model consumed by frontend views, layouts, and hooks.
 */
export interface User {
  id: string | number;
  name: string;
  phone?: string;
  user_name?: string;
  email?: string | null;
  image?: string | null;
  roles: BackendUserRole[];
  permissions: string[];
  isSuperAdmin: boolean;
  roleLabel: string;
  departments: UserDepartment[];
  /** Compact joined department names for navbar/sidebar subtitles */
  department?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

/**
 * Raw User resource structure returned from the Laravel backend API.
 */
export interface BackendUser {
  id: number | string;
  name: string;
  phone: string;
  user_name: string;
  email: string | null;
  image?: string | null;
  is_active: boolean;
  must_change_password: boolean;
  departments?: UserDepartment[] | null;
  roles?: BackendUserRole[] | null;
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserRequest {
  name: string;
  phone: string;
  user_name?: string | null;
  email: string;
  department_ids?: number[];
  role_ids?: number[];
  image?: File | null;
  is_active?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  user_name?: string | null;
  email?: string | null;
  department_ids?: number[];
  role_ids?: number[];
  image?: File | null;
  remove_image?: boolean;
}

export interface UpdateUserDepartmentStatusRequest {
  user_id: number;
  department_id: number;
  active: boolean;
}

export interface UserStats {
  users_count: number;
  active_users_count: number;
  inactive_users_count: number;
  super_admins_count: number;
}

export interface UserFilterParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: "all" | "active" | "inactive";
  department_id?: number | string;
}

export interface CreateUserData {
  user: BackendUser;
  temporary_password?: string;
  credentials_email_queued?: boolean;
}

/**
 * Central user normalization helper:
 * Converts raw BackendUser into the frontend User domain model using real roles & permissions.
 */
export function normalizeUser(backendUser: BackendUser): User {
  const departments = Array.isArray(backendUser.departments)
    ? backendUser.departments
    : [];

  const roles = Array.isArray(backendUser.roles) ? backendUser.roles : [];

  const permissions = Array.from(
    new Set(
      roles.flatMap((role) =>
        Array.isArray(role.permissions) ? role.permissions : []
      )
    )
  );

  const isSuperAdmin = roles.some(
    (role) => role.name === SYSTEM_ROLES.SUPER_ADMIN
  );

  const primaryRole = roles[0];
  const roleLabel =
    primaryRole?.label?.trim() ||
    primaryRole?.name?.trim() ||
    "بدون دور وظيفي";

  return {
    id: backendUser.id,
    name: backendUser.name,
    phone: backendUser.phone,
    user_name: backendUser.user_name,
    email: backendUser.email,
    image: backendUser.image ?? null,
    roles,
    permissions,
    isSuperAdmin,
    roleLabel,
    departments,
    department:
      departments.length > 0
        ? departments.map((dept) => dept.name).join("، ")
        : null,
    isActive: backendUser.is_active,
    createdAt: backendUser.created_at,
  };
}
