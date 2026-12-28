import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  BackupActionResponseData,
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
