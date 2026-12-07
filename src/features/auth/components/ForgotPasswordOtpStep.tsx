import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ForgotPasswordOtpResponseData } from "@/types";
import { useResendForgotPasswordOtp } from "../hooks/useForgotPassword";
import { useVerifyResetOtp } from "../hooks/useVerifyResetOtp";
import { cn } from "@/lib/utils";

const OTP_LENGTH = 6;

interface ForgotPasswordOtpStepProps {
  email: string;
  devCode?: string;
  resendAfterSeconds: number;
  onVerified: (resetToken: string) => void;
  onOtpResent: (data: ForgotPasswordOtpResponseData) => void;
  onChangeEmail: () => void;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ForgotPasswordOtpStep({
  email,
  devCode,
  resendAfterSeconds,
  onVerified,
  onOtpResent,
  onChangeEmail,
}: ForgotPasswordOtpStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [countdown, setCountdown] = useState<number>(resendAfterSeconds);
  const [copied, setCopied] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const { mutate: verifyOtp, isPending: isVerifying } = useVerifyResetOtp();
  const { mutate: resendOtp, isPending: isResending } =
    useResendForgotPasswordOtp();

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const code = digits.join("");
  const isComplete = code.length === OTP_LENGTH;

  const handleChangeDigit = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    if (cleaned.length > 1) {
      const pasted = cleaned.slice(0, OTP_LENGTH).split("");
      const next = Array(OTP_LENGTH).fill("");
      pasted.forEach((char, i) => {
        next[i] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);
    if (!pasted) return;

    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleAutoFillDevCode = () => {
    if (!devCode) return;
    const chars = devCode.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
    const next = Array(OTP_LENGTH).fill("");
    chars.forEach((char, i) => {
      next[i] = char;
    });
    setDigits(next);
    inputRefs.current[OTP_LENGTH - 1]?.focus();
  };

  const handleCopyDevCode = () => {
    if (!devCode) return;
    navigator.clipboard.writeText(devCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isComplete) {
      toast.error("يرجى إدخال رمز التحقق المكون من 6 أرقام");
      return;
    }

    verifyOtp(
      { email, code },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم التحقق من الرمز بنجاح");
          onVerified(res.data.reset_token);
        },
        onError: (err: Error) => {
          toast.error(err.message || "رمز التحقق غير صحيح أو منتهي الصلاحية");
        },
      }
    );
  };

  const handleResend = () => {
    if (countdown > 0 || isResending) return;
    resendOtp(
      { email },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم إعادة إرسال رمز التحقق بنجاح");
          setDigits(Array(OTP_LENGTH).fill(""));
          setCountdown(res.data.resend_after_seconds ?? 60);
          onOtpResent(res.data);
          inputRefs.current[0]?.focus();
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر إعادة إرسال رمز التحقق");
        },
      }
    );
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header matching Figma (35:4938) */}
      <div className="space-y-3 text-right">
        <div className="size-12 rounded-2xl bg-[#fbf5e8] dark:bg-[#f2be1a]/15 border border-[#cd9933]/25 flex items-center justify-center text-[#cd9933]">
          <ShieldCheck className="size-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-foreground tracking-tight">
            أدخل رمز التحقق
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            تم إرسال رمز تحقق مكون من 6 أرقام إلى البريد الإلكتروني{" "}
            <span className="font-bold text-foreground" dir="ltr">
              {email}
            </span>
          </p>
        </div>
      </div>

      {/* Simulated OTP Notification Card (only shown when backend returns code in testing mode) */}
      {devCode && (
        <div className="rounded-2xl border border-[#cd9933]/40 bg-[#fbf5e8] dark:bg-amber-950/30 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#8f6b24] dark:text-amber-300">
              <Sparkles className="size-3.5 shrink-0" />
              <span>محاكاة رمز التحقق (بيئة الاختبار)</span>
            </div>
            <button
              type="button"
              onClick={handleCopyDevCode}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8f6b24] dark:text-amber-300 hover:underline cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="size-3" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="size-3" />
                  <span>نسخ</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <code
              className="font-mono text-xl font-black tracking-[0.3em] text-primary dark:text-amber-200 select-all"
              dir="ltr"
            >
              {devCode}
            </code>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAutoFillDevCode}
              className="h-8 px-3 rounded-xl border-[#cd9933]/40 bg-card hover:bg-background text-xs font-bold text-foreground cursor-pointer"
            >
              تعبئة الرمز
            </Button>
          </div>
        </div>
      )}

      {/* 6-Digit OTP Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div
          className="grid grid-cols-6 gap-2 sm:gap-2.5"
          dir="ltr"
          aria-label="حقول رمز التحقق المكون من 6 أرقام"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={OTP_LENGTH}
              value={digit}
              disabled={isVerifying}
              onChange={(e) => handleChangeDigit(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              aria-label={`الرقم ${index + 1}`}
              className={cn(
                "h-13 sm:h-14 w-full rounded-xl border bg-card text-center font-mono text-xl font-extrabold text-foreground outline-none transition-all",
                digit
                  ? "border-primary ring-1 ring-primary/30"
                  : "border-border focus:border-primary focus:ring-2 focus:ring-primary/20"
              )}
            />
          ))}
        </div>

        <Button
          type="submit"
          disabled={isVerifying || !isComplete}
          className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {isVerifying ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>جاري التحقق من الرمز...</span>
            </>
          ) : (
            <span>التحقق من الرمز</span>
          )}
        </Button>
      </form>

      {/* Resend Timer & Change Email */}
      <div className="space-y-3 pt-1 text-center">
        <div className="flex items-center justify-center gap-2 text-xs">
          <span className="text-muted-foreground">لم يصلك الرمز؟</span>
          {countdown > 0 ? (
            <span className="font-bold text-foreground font-mono" dir="ltr">
              {formatTimer(countdown)}
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="inline-flex items-center gap-1 font-bold text-primary hover:underline cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={cn("size-3.5", isResending && "animate-spin")}
              />
              <span>إعادة إرسال الرمز</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onChangeEmail}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary hover:underline cursor-pointer transition-colors"
        >
          <ArrowRight className="size-3.5" />
          <span>تغيير البريد الإلكتروني</span>
        </button>
      </div>
    </div>
  );
}
