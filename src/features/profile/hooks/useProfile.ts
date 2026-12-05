import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/features/auth/api/authApi";

export const useProfile = () => {
  const { isAuthenticated, mustChangePassword } = useAuth();

  return useQuery({
    queryKey: ["profile"],
    queryFn: () => authApi.getMe(),
    enabled: isAuthenticated && !mustChangePassword,
  });
};
