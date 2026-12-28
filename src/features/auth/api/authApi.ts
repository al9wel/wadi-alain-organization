import { apiClient } from "@/lib/api-client";
import type {
  ApiResponse,
  AuthResponseData,
  BackendUser,
  ChangePasswordPayload,
  ForgotPasswordOtpResponseData,
  ForgotPasswordPayload,
  LoginCredentials,
  LogoutPayload,
  UpdateProfilePasswordPayload,
  VerifyResetOtpPayload,
  VerifyResetOtpResponseData,
} from "@/types";

export const login = async (
  credentials: LoginCredentials
): Promise<ApiResponse<AuthResponseData>> => {
  const response = await apiClient.post<ApiResponse<AuthResponseData>>(
    "/auth/login",
    {
      user_name: credentials.user_name.trim(),
      password: credentials.password,
      device_name: credentials.device_name || "web_portal",
    }
  );
  return response.data;
};

export const changePassword = async (
  payload: ChangePasswordPayload
): Promise<ApiResponse<AuthResponseData>> => {
  const response = await apiClient.post<ApiResponse<AuthResponseData>>(
    "/auth/change-password",
    {
      current_password: payload.current_password,
      new_password: payload.new_password,
      new_password_confirmation: payload.new_password_confirmation,
      email: payload.email.trim().toLowerCase(),
      device_name: payload.device_name || "web_portal",
    }
  );
  return response.data;
};

export const logout = async (
  payload?: LogoutPayload
): Promise<ApiResponse<null>> => {
  const response = await apiClient.post<ApiResponse<null>>("/auth/logout", {
    all_devices: payload?.all_devices ?? false,
  });
  return response.data;
};

export const getMe = async (): Promise<ApiResponse<BackendUser>> => {
  const response = await apiClient.get<ApiResponse<BackendUser>>("/auth/me");
  return response.data;
};

export const updateProfile = async (
  data: FormData
): Promise<ApiResponse<BackendUser>> => {
  if (!data.has("_method")) {
    data.append("_method", "PUT");
  }
  const response = await apiClient.post<ApiResponse<BackendUser>>(
    "/auth/me",
    data,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
};

export const forgotPassword = async (
  payload: ForgotPasswordPayload
): Promise<ApiResponse<ForgotPasswordOtpResponseData>> => {
  const response = await apiClient.post<
    ApiResponse<ForgotPasswordOtpResponseData>
  >("/auth/forgot-password", {
    email: payload.email.trim().toLowerCase(),
  });
  return response.data;
};

export const resendForgotPasswordOtp = async (
  payload: ForgotPasswordPayload
): Promise<ApiResponse<ForgotPasswordOtpResponseData>> => {
  const response = await apiClient.post<
    ApiResponse<ForgotPasswordOtpResponseData>
  >("/auth/forgot-password/resend", {
    email: payload.email.trim().toLowerCase(),
  });
  return response.data;
};

export const verifyForgotPasswordOtp = async (
  payload: VerifyResetOtpPayload
): Promise<ApiResponse<VerifyResetOtpResponseData>> => {
  const response = await apiClient.post<
    ApiResponse<VerifyResetOtpResponseData>
  >("/auth/forgot-password/verify", {
    email: payload.email.trim().toLowerCase(),
    code: payload.code.trim(),
  });
  return response.data;
};

export const updateProfilePassword = async (
  payload: UpdateProfilePasswordPayload,
  resetToken?: string
): Promise<ApiResponse<BackendUser>> => {
  const response = await apiClient.put<ApiResponse<BackendUser>>(
    "/auth/me/password",
    payload,
    resetToken
      ? {
          headers: {
            Authorization: `Bearer ${resetToken}`,
          },
        }
      : undefined
  );
  return response.data;
};

export const authApi = {
  login,
  changePassword,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resendForgotPasswordOtp,
  verifyForgotPasswordOtp,
  updateProfilePassword,
};
