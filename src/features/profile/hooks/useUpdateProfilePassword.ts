import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { authApi } from "@/features/auth/api/authApi";
import type { UpdateProfilePasswordPayload } from "@/types";

export const useUpdateProfilePassword = () => {
  const { isAuthenticated } = useAuth();

  return useMutation({
    mutationFn: (payload: UpdateProfilePasswordPayload) => {
      if (!isAuthenticated) {
        return Promise.reject(
          new Error("يجب تسجيل الدخول أولاً لتحديث كلمة المرور.")
        );
      }
      return authApi.updateProfilePassword(payload);
    },
  });
};
