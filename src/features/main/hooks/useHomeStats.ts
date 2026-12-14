import { useQuery } from "@tanstack/react-query";
import { homeApi } from "../api/homeApi";

export const useHomeStats = () => {
  return useQuery({
    queryKey: ["home", "stats"],
    queryFn: () => homeApi.getOverviewStats(),
    staleTime: 1000 * 60,
  });
};
