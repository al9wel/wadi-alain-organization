import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import type { UpdateProfilePasswordPayload } from "@/types";

interface ResetPasswordWithTokenVariables {
  payload: UpdateProfilePasswordPayload;
  resetToken: string;
}

export const useResetPasswordWithToken = () => {
  return useMutation({
    mutationFn: ({ payload, resetToken }: ResetPasswordWithTokenVariables) =>
      authApi.updateProfilePassword(payload, resetToken),
  });
};
