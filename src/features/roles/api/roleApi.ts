import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  AssignCustomPermissionsRequest,
  AssignRoleTemplateRequest,
  BackendUser,
  CreateRoleTemplateRequest,
  DeleteRoleResult,
  PaginatedResponse,
  PermissionGroup,
  RoleFilterParams,
  RoleStats,
  RoleTemplate,
  SyncUserRolesRequest,
  UpdateRoleRequest,
} from "@/types";

export const roleApi = {
  getGroupedPermissions: async (): Promise<ApiResponse<PermissionGroup[]>> => {
    const response = await apiClient.get<ApiResponse<PermissionGroup[]>>("/permissions");
    return response.data;
  },

  getRoleStats: async (): Promise<ApiResponse<RoleStats>> => {
    const response = await apiClient.get<ApiResponse<RoleStats>>("/roles/stats");
    return response.data;
  },

  getRoles: async (
    params?: RoleFilterParams
  ): Promise<PaginatedResponse<RoleTemplate>> => {
    const response = await apiClient.get<PaginatedResponse<RoleTemplate>>("/roles", {
      params,
    });
    return response.data;
  },

  getRoleById: async (id: number): Promise<ApiResponse<RoleTemplate>> => {
    const response = await apiClient.get<ApiResponse<RoleTemplate>>(`/roles/${id}`);
    return response.data;
  },

  createTemplate: async (
    payload: CreateRoleTemplateRequest
  ): Promise<ApiResponse<RoleTemplate>> => {
    const response = await apiClient.post<ApiResponse<RoleTemplate>>(
      "/roles/create-template",
      payload
    );
    return response.data;
  },

  updateRole: async (
    id: number,
    payload: UpdateRoleRequest
  ): Promise<ApiResponse<RoleTemplate>> => {
    const response = await apiClient.put<ApiResponse<RoleTemplate>>(
      `/roles/${id}`,
      payload
    );
    return response.data;
  },

  deleteRole: async (
    id: number,
    confirm = false
  ): Promise<ApiResponse<DeleteRoleResult>> => {
    const response = await apiClient.delete<ApiResponse<DeleteRoleResult>>(
      `/roles/${id}`,
      {
        params: confirm ? { confirm: true } : undefined,
      }
    );
    return response.data;
  },

  assignTemplate: async (
    payload: AssignRoleTemplateRequest
  ): Promise<ApiResponse<BackendUser[]>> => {
    const response = await apiClient.post<ApiResponse<BackendUser[]>>(
      "/roles/assign-template",
      payload
    );
    return response.data;
  },

  assignCustomPermissions: async (
    payload: AssignCustomPermissionsRequest
  ): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.post<ApiResponse<BackendUser>>(
      "/roles/assign-custom",
      payload
    );
    return response.data;
  },

  syncUserRoles: async (
    userId: number,
    payload: SyncUserRolesRequest
  ): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.put<ApiResponse<BackendUser>>(
      `/users/${userId}/roles`,
      payload
    );
    return response.data;
  },
};
