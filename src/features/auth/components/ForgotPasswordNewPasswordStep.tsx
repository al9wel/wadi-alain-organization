import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useSecuritySettings } from "@/hooks/useSecuritySettings";
import {
  createNewPasswordOnlySchema,
  formatPasswordMinChars,
  type NewPasswordOnlyValues,
} from "../schemas/auth.schemas";
import { useResetPasswordWithToken } from "../hooks/useResetPasswordWithToken";
import { cn } from "@/lib/utils";

interface ForgotPasswordNewPasswordStepProps {
  resetToken: string;
  onSuccess: () => void;
}

function getPasswordStrength(
  password: string,
  minLength: number
): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!password) return { score: 0, label: "", barClass: "bg-muted" };
  let score = 0;
  if (password.length >= minLength) score += 1;
  if (password.length >= Math.max(12, minLength + 4)) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) {
    return { score: 1, label: "ضعيفة", barClass: "bg-rose-500" };
  }
  if (score === 2) {
    return { score: 2, label: "متوسطة", barClass: "bg-amber-500" };
  }
  if (score === 3) {
    return { score: 3, label: "جيدة", barClass: "bg-[#cd9933]" };
  }
  return { score: 4, label: "قوية", barClass: "bg-emerald-500" };
}

export function ForgotPasswordNewPasswordStep({
  resetToken,
  onSuccess,
}: ForgotPasswordNewPasswordStepProps) {
  const { passwordMinLength } = useSecuritySettings();
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { mutate: resetPassword, isPending } = useResetPasswordWithToken();

  const schema = useMemo(
    () => createNewPasswordOnlySchema(passwordMinLength),
    [passwordMinLength]
  );
  const minCharsLabel = formatPasswordMinChars(passwordMinLength);

  const form = useForm<NewPasswordOnlyValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      new_password: "",
      new_password_confirmation: "",
    },
  });

  const passwordValue = form.watch("new_password");
  const confirmValue = form.watch("new_password_confirmation");
  const strength = getPasswordStrength(passwordValue, passwordMinLength);
  const hasMinLength = passwordValue.length >= passwordMinLength;
  const passwordsMatch =
    passwordValue.length > 0 && passwordValue === confirmValue;

  const handleSubmit = (values: NewPasswordOnlyValues) => {
    resetPassword(
      { payload: values, resetToken },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث كلمة المرور بنجاح");
          onSuccess();
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث كلمة المرور، يرجى المحاولة مجدداً");
        },
      }
    );
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header matching Figma (35:4981) */}
      <div className="space-y-3 text-right">
        <div className="size-12 rounded-2xl bg-[#fbf5e8] dark:bg-[#f2be1a]/15 border border-[#cd9933]/25 flex items-center justify-center text-[#cd9933]">
          <Lock className="size-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-foreground tracking-tight">
            إنشاء كلمة مرور جديدة
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            اختر كلمة مرور جديدة وآمنة لحسابك حتى تتمكن من تسجيل الدخول مجدداً.
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* New Password */}
          <FormField
            control={form.control}
            name="new_password"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  كلمة المرور الجديدة
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showNew ? "text" : "password"}
                      disabled={isPending}
                      placeholder={`أدخل ${minCharsLabel} على الأقل`}
                      dir="ltr"
                      className="h-12 pl-11 pr-11 bg-card border-border rounded-xl text-sm text-right"
                    />
                    <Lock className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowNew((prev) => !prev)}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary cursor-pointer"
                      tabIndex={-1}
                    >
                      {showNew ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </FormControl>

                {/* 4-bar strength indicator matching Figma */}
                {passwordValue.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={cn(
                            "h-1.5 rounded-full transition-colors",
                            level <= strength.score
                              ? strength.barClass
                              : "bg-muted"
                          )}
                        />
                      ))}
                    </div>
                    <p className="text-[11px] font-bold text-muted-foreground text-left">
                      قوة كلمة المرور: {strength.label}
                    </p>
                  </div>
                )}

                <FormMessage className="text-xs text-rose-500 font-medium" />
              </FormItem>
            )}
          />

          {/* Confirm Password */}
          <FormField
            control={form.control}
            name="new_password_confirmation"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  تأكيد كلمة المرور الجديدة
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type={showConfirm ? "text" : "password"}
                      disabled={isPending}
                      placeholder="أعد كتابة كلمة المرور الجديدة"
                      dir="ltr"
                      className="h-12 pl-11 pr-11 bg-card border-border rounded-xl text-sm text-right"
                    />
                    <Lock className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary cursor-pointer"
                      tabIndex={-1}
                    >
                      {showConfirm ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-rose-500 font-medium" />
              </FormItem>
            )}
          />

          {/* Compact Requirements Checklist */}
          <div className="rounded-xl bg-surface-alt/60 border border-border/80 p-3 space-y-1.5 text-xs">
            <div
              className={cn(
                "flex items-center gap-2 font-bold",
                hasMinLength
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
              )}
            >
              <Check className="size-3.5 shrink-0" />
              <span>تتكون من {minCharsLabel} على الأقل</span>
            </div>
            <div
              className={cn(
                "flex items-center gap-2 font-bold",
                passwordsMatch
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground"
              )}
            >
              <Check className="size-3.5 shrink-0" />
              <span>تطابق كلمة المرور مع التأكيد</span>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>جاري تحديث كلمة المرور...</span>
              </>
            ) : (
              <span>تحديث كلمة المرور</span>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}
