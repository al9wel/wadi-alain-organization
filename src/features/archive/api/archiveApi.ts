import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  ArchiveFolder,
  ArchiveFolderFilterParams,
  ArchiveFoldersPaginatedResponse,
  ConfirmArchiveUploadsPayload,
  ConfirmArchiveUploadsResponseData,
  CreateArchiveFolderPayload,
  MoveArchiveFolderPayload,
  PresignArchiveUploadsPayload,
  PresignArchiveUploadsResponseData,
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

  presignFiles: async (
    payload: PresignArchiveUploadsPayload
  ): Promise<ApiResponse<PresignArchiveUploadsResponseData>> => {
    const response = await apiClient.post<
      ApiResponse<PresignArchiveUploadsResponseData>
    >("/archive/files/presign", payload);
    return response.data;
  },

  uploadToPresignedUrl: async (
    uploadUrl: string,
    file: Blob,
    headers: Record<string, string>,
    onProgress?: (percent: number) => void
  ): Promise<void> => {
    await axios.put(uploadUrl, file, {
      headers,
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        const percent = Math.min(
          100,
          Math.round((event.loaded * 100) / event.total)
        );
        onProgress(percent);
      },
    });
  },

  confirmFiles: async (
    payload: ConfirmArchiveUploadsPayload
  ): Promise<ApiResponse<ConfirmArchiveUploadsResponseData>> => {
    const response = await apiClient.post<
      ApiResponse<ConfirmArchiveUploadsResponseData>
    >("/archive/files/confirm", payload);
    return response.data;
  },
};
