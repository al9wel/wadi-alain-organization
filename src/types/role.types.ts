export interface PermissionItem {
  id: number;
  name: string;
  label: string;
  group?: string;
  group_label?: string;
}

export interface PermissionGroup {
  group: string;
  label: string;
  permissions: PermissionItem[];
}

export interface RoleTemplate {
  id: number;
  name: string;
  label: string | null;
  description: string | null;
  is_system: boolean;
  is_template: boolean;
  users_count?: number;
  permissions_count?: number;
  permissions?: PermissionItem[];
  created_at: string;
  updated_at: string;
}

export interface RoleStatsSummaryItem {
  id: number;
  name: string;
  label: string | null;
  is_template: boolean;
  users_count: number;
}

export interface RoleTemplateStatsItem {
  id: number;
  name: string;
  label: string | null;
  is_system: boolean;
  users_count: number;
  permissions_count: number;
}

export interface RoleStats {
  roles_count: number;
  templates_count: number;
  custom_roles_count: number;
  roles: RoleStatsSummaryItem[];
  templates: RoleTemplateStatsItem[];
  custom_roles: RoleTemplateStatsItem[];
}

export interface RoleFilterParams {
  page?: number;
  per_page?: number;
  search?: string;
  is_template?: boolean;
}

export interface CreateRoleTemplateRequest {
  name: string;
  label?: string | null;
  description?: string | null;
  permissions: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  label?: string | null;
  description?: string | null;
  permissions?: string[];
  add_permissions?: string[];
  remove_permissions?: string[];
}

export interface AssignRoleTemplateRequest {
  user_ids: number[];
  role_ids: number[];
}

export interface AssignCustomPermissionsRequest {
  user_id: number;
  role: string;
  permissions: string[];
}

export interface SyncUserRolesRequest {
  role_ids: number[];
}

export interface DeleteRoleResult {
  deleted_role_id: number;
  detached_users_count: number;
}
