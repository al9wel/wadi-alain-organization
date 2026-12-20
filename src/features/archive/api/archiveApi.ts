import axios from "axios";
import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  ArchiveFile,
  ArchiveFileFilterParams,
  ArchiveFolder,
  ArchiveFolderFilterParams,
  ArchiveFoldersPaginatedResponse,
  ConfirmArchiveUploadsPayload,
  ConfirmArchiveUploadsResponseData,
  CreateArchiveFolderPayload,
  CreateSharedLinkPayload,
  DeleteArchiveFilesPayload,
  DeleteArchiveFilesResponseData,
  DeleteArchiveFoldersPayload,
  DeleteArchiveFoldersResponseData,
  MoveArchiveFilesPayload,
  MoveArchiveFilesResponseData,
  MoveArchiveFolderPayload,
  PaginatedResponse,
  PresignArchiveUploadsPayload,
  PresignArchiveUploadsResponseData,
  SharedLink,
  SharedLinksFilterParams,
  UpdateArchiveFilePayload,
  UpdateArchiveFolderPayload,
  UpdateSharedLinkPayload,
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

  getFiles: async (
    params?: ArchiveFileFilterParams
  ): Promise<PaginatedResponse<ArchiveFile>> => {
    const response = await apiClient.get<PaginatedResponse<ArchiveFile>>(
      "/archive/files",
      { params }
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

  updateFile: async (
    id: number | string,
    payload: UpdateArchiveFilePayload
  ): Promise<ApiResponse<ArchiveFile>> => {
    const response = await apiClient.patch<ApiResponse<ArchiveFile>>(
      `/archive/files/${id}`,
      payload
    );
    return response.data;
  },

  moveFiles: async (
    payload: MoveArchiveFilesPayload
  ): Promise<ApiResponse<MoveArchiveFilesResponseData>> => {
    const response = await apiClient.patch<
      ApiResponse<MoveArchiveFilesResponseData>
    >("/archive/files/move", payload);
    return response.data;
  },

  deleteFiles: async (
    payload: DeleteArchiveFilesPayload
  ): Promise<ApiResponse<DeleteArchiveFilesResponseData>> => {
    const response = await apiClient.delete<
      ApiResponse<DeleteArchiveFilesResponseData>
    >("/archive/files", { data: payload });
    return response.data;
  },

  deleteFolders: async (
    payload: DeleteArchiveFoldersPayload
  ): Promise<ApiResponse<DeleteArchiveFoldersResponseData>> => {
    const response = await apiClient.delete<
      ApiResponse<DeleteArchiveFoldersResponseData>
    >("/archive/folders", { data: payload });
    return response.data;
  },

  getSharedLinks: async (
    params?: SharedLinksFilterParams
  ): Promise<PaginatedResponse<SharedLink>> => {
    const response = await apiClient.get<PaginatedResponse<SharedLink>>(
      "/shares",
      { params }
    );
    return response.data;
  },

  createSharedLink: async (
    payload: CreateSharedLinkPayload
  ): Promise<ApiResponse<SharedLink>> => {
    const response = await apiClient.post<ApiResponse<SharedLink>>(
      "/shares",
      payload
    );
    return response.data;
  },

  updateSharedLink: async (
    shareUuid: string,
    payload: UpdateSharedLinkPayload
  ): Promise<ApiResponse<SharedLink>> => {
    const response = await apiClient.patch<ApiResponse<SharedLink>>(
      `/shares/${shareUuid}`,
      payload
    );
    return response.data;
  },

  revokeSharedLink: async (
    shareUuid: string
  ): Promise<ApiResponse<SharedLink>> => {
    const response = await apiClient.delete<ApiResponse<SharedLink>>(
      `/shares/${shareUuid}`
    );
    return response.data;
  },
};
