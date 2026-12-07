import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import type { VerifyResetOtpPayload } from "@/types";

export const useVerifyResetOtp = () => {
  return useMutation({
    mutationFn: (payload: VerifyResetOtpPayload) =>
      authApi.verifyForgotPasswordOtp(payload),
  });
};
