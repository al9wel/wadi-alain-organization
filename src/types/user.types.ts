import type { Role } from "./role.types";
import { ROLES } from "@/constants/roles";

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
  label: string;
  is_system?: boolean;
  is_template?: boolean;
  permissions?: string[];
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
  role: Role;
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
  departments?: UserDepartment[];
  roles?: BackendUserRole[];
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserRequest {
  name: string;
  phone: string;
  email?: string | null;
  department_ids?: number[];
  image?: File | null;
  is_active?: boolean;
}

export interface UpdateUserRequest {
  name?: string;
  phone?: string;
  email?: string | null;
  department_ids?: number[];
  image?: File | null;
  remove_image?: boolean;
}

export interface UserStats {
  users_count: number;
  active_users_count: number;
  inactive_users_count: number;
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
}

/**
 * Central user normalization helper:
 * Converts raw BackendUser into the frontend User domain model.
 * Assigns temporary central ADMIN role until backend RBAC module is connected.
 */
export function normalizeUser(backendUser: BackendUser): User {
  const departments = Array.isArray(backendUser.departments)
    ? backendUser.departments
    : [];

  return {
    id: backendUser.id,
    name: backendUser.name,
    phone: backendUser.phone,
    user_name: backendUser.user_name,
    email: backendUser.email,
    image: backendUser.image ?? null,
    role: ROLES.ADMIN,
    departments,
    department:
      departments.length > 0
        ? departments.map((dept) => dept.name).join("، ")
        : null,
    isActive: backendUser.is_active,
    createdAt: backendUser.created_at,
  };
}
