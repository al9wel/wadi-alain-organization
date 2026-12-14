import { apiClient } from "@/lib/api-client";
import type { ApiResponse, HomeOverviewStats } from "@/types";

export const homeApi = {
  getOverviewStats: async (): Promise<ApiResponse<HomeOverviewStats>> => {
    const response =
      await apiClient.get<ApiResponse<HomeOverviewStats>>("/home/stats");
    return response.data;
  },
};
