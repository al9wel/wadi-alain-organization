import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import type { ForgotPasswordPayload } from "@/types";

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authApi.forgotPassword(payload),
  });
};

export const useResendForgotPasswordOtp = () => {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authApi.resendForgotPasswordOtp(payload),
  });
};
