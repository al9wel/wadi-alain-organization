import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  BackupActionResponseData,
  BackupFile,
  CreateBackupPayload,
  RestoreBackupPayload,
  SystemSettings,
  UpdateSystemSettingsPayload,
} from "@/types";

export const settingsApi = {
  getSettings: async (): Promise<ApiResponse<SystemSettings>> => {
    const response =
      await apiClient.get<ApiResponse<SystemSettings>>("/settings");
    return response.data;
  },

  updateSettings: async (
    payload: UpdateSystemSettingsPayload
  ): Promise<ApiResponse<SystemSettings>> => {
    const response = await apiClient.put<ApiResponse<SystemSettings>>(
      "/settings",
      payload
    );
    return response.data;
  },

  getBackups: async (): Promise<ApiResponse<BackupFile[]>> => {
    const response = await apiClient.get<ApiResponse<BackupFile[]>>("/backups");
    return response.data;
  },

  downloadBackup: async (name: string): Promise<Blob> => {
    const response = await apiClient.get<Blob>("/backups/download", {
      params: { name },
      responseType: "blob",
      timeout: 0,
    });
    return response.data;
  },

  createBackup: async (
    payload?: CreateBackupPayload
  ): Promise<ApiResponse<BackupActionResponseData>> => {
    const response = await apiClient.post<ApiResponse<BackupActionResponseData>>(
      "/backups",
      payload ?? {}
    );
    return response.data;
  },

  restoreBackup: async (
    payload: RestoreBackupPayload
  ): Promise<ApiResponse<BackupActionResponseData>> => {
    const response = await apiClient.post<ApiResponse<BackupActionResponseData>>(
      "/backups/restore",
      payload
    );
    return response.data;
  },
};
