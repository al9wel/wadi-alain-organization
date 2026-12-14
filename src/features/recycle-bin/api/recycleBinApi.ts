import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  EmptyRecycleBinResponseData,
  ForceDeleteFilesPayload,
  ForceDeleteFilesResponseData,
  ForceDeleteFoldersPayload,
  ForceDeleteFoldersResponseData,
  PaginatedResponse,
  RecycleBinFilterParams,
  RecycleBinStats,
  RestoreFilesPayload,
  RestoreFoldersPayload,
  TrashedFolderItem,
  TrashedItem,
} from "@/types";

export const recycleBinApi = {
  getItems: async (
    params?: RecycleBinFilterParams
  ): Promise<PaginatedResponse<TrashedItem>> => {
    const response = await apiClient.get<PaginatedResponse<TrashedItem>>(
      "/recycle-bin",
      { params }
    );
    return response.data;
  },

  getStats: async (
    departmentId?: number
  ): Promise<ApiResponse<RecycleBinStats>> => {
    const response = await apiClient.get<ApiResponse<RecycleBinStats>>(
      "/recycle-bin/stats",
      { params: departmentId ? { department_id: departmentId } : undefined }
    );
    return response.data;
  },

  getTrashedFolderById: async (
    folderId: number | string
  ): Promise<ApiResponse<TrashedFolderItem>> => {
    const response = await apiClient.get<ApiResponse<TrashedFolderItem>>(
      `/recycle-bin/folders/${folderId}`
    );
    return response.data;
  },

  restoreFolders: async (
    payload: RestoreFoldersPayload
  ): Promise<ApiResponse<{ restored_count: number }>> => {
    const response = await apiClient.post<
      ApiResponse<{ restored_count: number }>
    >("/recycle-bin/folders/restore", payload);
    return response.data;
  },

  restoreFiles: async (
    payload: RestoreFilesPayload
  ): Promise<ApiResponse<{ restored_count: number }>> => {
    const response = await apiClient.post<
      ApiResponse<{ restored_count: number }>
    >("/recycle-bin/files/restore", payload);
    return response.data;
  },

  forceDeleteFolders: async (
    payload: ForceDeleteFoldersPayload
  ): Promise<ApiResponse<ForceDeleteFoldersResponseData>> => {
    const response = await apiClient.delete<
      ApiResponse<ForceDeleteFoldersResponseData>
    >("/recycle-bin/folders", { data: payload });
    return response.data;
  },

  forceDeleteFiles: async (
    payload: ForceDeleteFilesPayload
  ): Promise<ApiResponse<ForceDeleteFilesResponseData>> => {
    const response = await apiClient.delete<
      ApiResponse<ForceDeleteFilesResponseData>
    >("/recycle-bin/files", { data: payload });
    return response.data;
  },

  empty: async (): Promise<ApiResponse<EmptyRecycleBinResponseData>> => {
    const response = await apiClient.delete<
      ApiResponse<EmptyRecycleBinResponseData>
    >("/recycle-bin/empty");
    return response.data;
  },
};
