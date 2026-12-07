import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  PaginatedResponse,
  BackendUser,
  UserFilterParams,
  CreateUserData,
  UserStats,
  UpdateUserDepartmentStatusRequest,
} from "@/types";

export const userApi = {
  getUsers: async (params?: UserFilterParams): Promise<PaginatedResponse<BackendUser>> => {
    const response = await apiClient.get<PaginatedResponse<BackendUser>>("/users", {
      params,
    });
    return response.data;
  },

  getUserById: async (id: number | string): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.get<ApiResponse<BackendUser>>(`/users/${id}`);
    return response.data;
  },

  getUserStats: async (): Promise<ApiResponse<UserStats>> => {
    const response = await apiClient.get<ApiResponse<UserStats>>("/users/stats");
    return response.data;
  },

  createUser: async (data: FormData): Promise<ApiResponse<CreateUserData>> => {
    const response = await apiClient.post<ApiResponse<CreateUserData>>("/users", data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  updateUser: async (
    id: number | string,
    data: FormData
  ): Promise<ApiResponse<BackendUser>> => {
    data.append("_method", "PUT");
    const response = await apiClient.post<ApiResponse<BackendUser>>(`/users/${id}`, data, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  activateUser: async (id: number | string): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.patch<ApiResponse<BackendUser>>(`/users/${id}/activate`);
    return response.data;
  },

  deactivateUser: async (id: number | string): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.patch<ApiResponse<BackendUser>>(`/users/${id}/deactivate`);
    return response.data;
  },

  updateUserDepartmentStatus: async (
    payload: UpdateUserDepartmentStatusRequest
  ): Promise<ApiResponse<BackendUser>> => {
    const response = await apiClient.patch<ApiResponse<BackendUser>>(
      "/users/department-status",
      payload
    );
    return response.data;
  },
};
