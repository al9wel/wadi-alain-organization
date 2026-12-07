import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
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
};
