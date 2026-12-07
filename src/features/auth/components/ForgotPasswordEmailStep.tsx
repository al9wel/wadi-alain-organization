import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, KeyRound, Loader2, Mail } from "lucide-react";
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
import { ROUTES } from "@/constants/routes";
import type { ForgotPasswordOtpResponseData } from "@/types";
import {
  forgotPasswordEmailSchema,
  type ForgotPasswordEmailValues,
} from "../schemas/auth.schemas";
import { useForgotPassword } from "../hooks/useForgotPassword";

interface ForgotPasswordEmailStepProps {
  defaultEmail?: string;
  onSuccess: (data: ForgotPasswordOtpResponseData) => void;
}

export function ForgotPasswordEmailStep({
  defaultEmail = "",
  onSuccess,
}: ForgotPasswordEmailStepProps) {
  const { mutate: sendOtp, isPending } = useForgotPassword();

  const form = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: {
      email: defaultEmail,
    },
  });

  const handleSubmit = (values: ForgotPasswordEmailValues) => {
    sendOtp(values, {
      onSuccess: (res) => {
        toast.success(res.message || "تم إرسال رمز التحقق بنجاح");
        onSuccess(res.data);
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر إرسال رمز التحقق، يرجى المحاولة لاحقاً");
      },
    });
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="space-y-3 text-right">
        <div className="size-12 rounded-2xl bg-[#fbf5e8] dark:bg-[#f2be1a]/15 border border-[#cd9933]/25 flex items-center justify-center text-[#cd9933]">
          <KeyRound className="size-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-[26px] font-extrabold text-foreground tracking-tight">
            نسيت كلمة المرور؟
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            أدخل البريد الإلكتروني المرتبط بحسابك وسنرسل لك رمز تحقق مكوناً من 6
            أرقام لإعادة تعيين كلمة المرور.
          </p>
        </div>
      </div>

      {/* Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  البريد الإلكتروني
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      type="email"
                      disabled={isPending}
                      placeholder="user@wadialain.org"
                      dir="ltr"
                      className="h-12 pl-4 pr-11 bg-card border-border rounded-xl text-sm text-right focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary transition-all"
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
                      <Mail className="size-4" />
                    </div>
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-rose-500 font-medium" />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-12 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>جاري إرسال رمز التحقق...</span>
              </>
            ) : (
              <span>إرسال رمز التحقق</span>
            )}
          </Button>
        </form>
      </Form>

      <div className="text-center pt-1">
        <Link
          to={ROUTES.PUBLIC.AUTH}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary hover:underline transition-colors"
        >
          <ArrowRight className="size-3.5" />
          <span>العودة لتسجيل الدخول</span>
        </Link>
      </div>
    </div>
  );
}
