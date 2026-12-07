import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/constants/routes";
import type { ForgotPasswordOtpResponseData } from "@/types";
import { AuthLayout } from "../components/AuthLayout";
import { ForgotPasswordEmailStep } from "../components/ForgotPasswordEmailStep";
import { ForgotPasswordOtpStep } from "../components/ForgotPasswordOtpStep";
import { ForgotPasswordNewPasswordStep } from "../components/ForgotPasswordNewPasswordStep";
import { PasswordSuccess } from "../components/PasswordSuccess";

type ForgotPasswordStep = "email" | "otp" | "new-password" | "success";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<ForgotPasswordStep>("email");
  const [email, setEmail] = useState("");
  const [devCode, setDevCode] = useState<string | undefined>(undefined);
  const [resendAfterSeconds, setResendAfterSeconds] = useState(60);
  const [resetToken, setResetToken] = useState("");

  const handleOtpSent = (data: ForgotPasswordOtpResponseData) => {
    setEmail(data.email);
    setDevCode(data.code);
    setResendAfterSeconds(data.resend_after_seconds ?? 60);
    setStep("otp");
  };

  const handleOtpResent = (data: ForgotPasswordOtpResponseData) => {
    setDevCode(data.code);
    setResendAfterSeconds(data.resend_after_seconds ?? 60);
  };

  const handleOtpVerified = (token: string) => {
    setResetToken(token);
    setStep("new-password");
  };

  const handlePasswordUpdated = () => {
    setResetToken("");
    setDevCode(undefined);
    setStep("success");
  };

  return (
    <AuthLayout showBackLink={step !== "success"}>
      {step === "email" && (
        <ForgotPasswordEmailStep
          defaultEmail={email}
          onSuccess={handleOtpSent}
        />
      )}

      {step === "otp" && (
        <ForgotPasswordOtpStep
          email={email}
          devCode={devCode}
          resendAfterSeconds={resendAfterSeconds}
          onVerified={handleOtpVerified}
          onOtpResent={handleOtpResent}
          onChangeEmail={() => setStep("email")}
        />
      )}

      {step === "new-password" && (
        <ForgotPasswordNewPasswordStep
          resetToken={resetToken}
          onSuccess={handlePasswordUpdated}
        />
      )}

      {step === "success" && (
        <PasswordSuccess
          onBackToLogin={() => navigate(ROUTES.PUBLIC.AUTH, { replace: true })}
        />
      )}
    </AuthLayout>
  );
}
