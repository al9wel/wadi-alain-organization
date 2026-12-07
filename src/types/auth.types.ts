import type { BackendUser } from "./user.types";

export interface LoginCredentials {
  user_name: string;
  password: string;
  device_name?: string;
  rememberMe?: boolean;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
  email: string;
  device_name?: string;
}

export interface LogoutPayload {
  all_devices?: boolean;
}

export interface AuthResponseData {
  token: string;
  token_type: string;
  must_change_password: boolean;
  user: BackendUser;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ForgotPasswordOtpResponseData {
  email: string;
  /** Exposed by backend only in dev/testing mode for OTP simulation */
  code?: string;
  expires_in_seconds: number;
  resend_after_seconds: number;
}

export interface VerifyResetOtpPayload {
  email: string;
  code: string;
}

export interface VerifyResetOtpResponseData {
  reset_token: string;
  token_type: string;
  expires_in_seconds: number;
}

export interface UpdateProfilePasswordPayload {
  new_password: string;
  new_password_confirmation: string;
}
