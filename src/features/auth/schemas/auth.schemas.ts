import * as z from "zod";

/**
 * Arabic unit helper matching backend UpdateProfilePasswordRequest::passwordMinLengthMessage().
 */
export function formatPasswordMinChars(minLength: number): string {
  const unit = minLength <= 10 ? "أحرف" : "حرفاً";
  return `${minLength} ${unit}`;
}

/**
 * Login validation schema:
 * Strictly accepts the user's existing credentials without artificial complexity constraints.
 */
export const loginSchema = z.object({
  user_name: z
    .string()
    .min(1, "يرجى إدخال اسم المستخدم أو البريد الإلكتروني")
    .max(255, "اسم المستخدم يجب ألا يتجاوز 255 حرفاً"),
  password: z
    .string()
    .min(1, "يرجى إدخال كلمة المرور"),
  rememberMe: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Change / New password validation schema factory:
 * Dynamically enforces the system password_min_length setting from Zustand.
 */
export function createChangePasswordSchema(minLength = 8) {
  return z
    .object({
      email: z
        .string()
        .trim()
        .min(1, "البريد الإلكتروني مطلوب لإكمال إعداد الحساب")
        .email("صيغة البريد الإلكتروني غير صحيحة")
        .max(255, "البريد الإلكتروني يجب ألا يتجاوز 255 حرفاً"),
      current_password: z
        .string()
        .min(1, "يرجى إدخال كلمة المرور الحالية أو المؤقتة"),
      new_password: z
        .string()
        .min(
          minLength,
          `كلمة المرور يجب ألا تقل عن ${formatPasswordMinChars(minLength)}`
        ),
      new_password_confirmation: z
        .string()
        .min(1, "يرجى تأكيد كلمة المرور الجديدة"),
    })
    .refine((data) => data.new_password === data.new_password_confirmation, {
      message: "كلمتا المرور غير متطابقتين",
      path: ["new_password_confirmation"],
    });
}

export const changePasswordSchema = createChangePasswordSchema(8);

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const forgotPasswordEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "يرجى إدخال البريد الإلكتروني")
    .email("صيغة البريد الإلكتروني غير صحيحة")
    .max(255, "البريد الإلكتروني يجب ألا يتجاوز 255 حرفاً"),
});

export type ForgotPasswordEmailValues = z.infer<
  typeof forgotPasswordEmailSchema
>;

export const verifyOtpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "رمز التحقق يجب أن يتكون من 6 أرقام"),
});

export type VerifyOtpValues = z.infer<typeof verifyOtpSchema>;

/**
 * New password-only validation schema factory (Forgot Password & Profile Password):
 * Dynamically enforces the system password_min_length setting from Zustand.
 */
export function createNewPasswordOnlySchema(minLength = 8) {
  return z
    .object({
      new_password: z
        .string()
        .min(
          minLength,
          `كلمة المرور يجب ألا تقل عن ${formatPasswordMinChars(minLength)}`
        )
        .max(255, "كلمة المرور طويلة جداً"),
      new_password_confirmation: z
        .string()
        .min(1, "يرجى تأكيد كلمة المرور الجديدة"),
    })
    .refine((data) => data.new_password === data.new_password_confirmation, {
      message: "كلمتا المرور غير متطابقتين",
      path: ["new_password_confirmation"],
    });
}

export const newPasswordOnlySchema = createNewPasswordOnlySchema(8);

export type NewPasswordOnlyValues = z.infer<typeof newPasswordOnlySchema>;
