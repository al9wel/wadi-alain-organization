import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  ArchiveFolder,
  ArchiveFolderFilterParams,
  ArchiveFoldersPaginatedResponse,
  CreateArchiveFolderPayload,
  MoveArchiveFolderPayload,
  UpdateArchiveFolderPayload,
} from "@/types";

export const archiveApi = {
  getFolders: async (
    params?: ArchiveFolderFilterParams
  ): Promise<ArchiveFoldersPaginatedResponse> => {
    const response = await apiClient.get<ArchiveFoldersPaginatedResponse>(
      "/archive/folders",
      { params }
    );
    return response.data;
  },

  getFolderById: async (
    id: number | string
  ): Promise<ApiResponse<ArchiveFolder>> => {
    const response = await apiClient.get<ApiResponse<ArchiveFolder>>(
      `/archive/folders/${id}`
    );
    return response.data;
  },

  createFolder: async (
    payload: CreateArchiveFolderPayload
  ): Promise<ApiResponse<ArchiveFolder>> => {
    const response = await apiClient.post<ApiResponse<ArchiveFolder>>(
      "/archive/folders",
      payload
    );
    return response.data;
  },

  updateFolder: async (
    id: number | string,
    payload: UpdateArchiveFolderPayload
  ): Promise<ApiResponse<ArchiveFolder>> => {
    const response = await apiClient.put<ApiResponse<ArchiveFolder>>(
      `/archive/folders/${id}`,
      payload
    );
    return response.data;
  },

  moveFolder: async (
    id: number | string,
    payload: MoveArchiveFolderPayload
  ): Promise<ApiResponse<ArchiveFolder>> => {
    const response = await apiClient.put<ApiResponse<ArchiveFolder>>(
      `/archive/folders/${id}/move`,
      payload
    );
    return response.data;
  },
};
