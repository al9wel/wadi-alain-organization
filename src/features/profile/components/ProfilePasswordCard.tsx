import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, KeyRound, Loader2, Lock } from "lucide-react";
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
import { useUpdateProfilePassword } from "../hooks/useUpdateProfilePassword";

const updatePasswordSchema = z
  .object({
    new_password: z
      .string()
      .min(8, "كلمة المرور يجب أن تتكون من 8 أحرف على الأقل")
      .max(255, "كلمة المرور طويلة جداً"),
    new_password_confirmation: z
      .string()
      .min(1, "يرجى تأكيد كلمة المرور الجديدة"),
  })
  .refine((data) => data.new_password === data.new_password_confirmation, {
    message: "كلمتا المرور غير متطابقتين",
    path: ["new_password_confirmation"],
  });

type UpdatePasswordValues = z.infer<typeof updatePasswordSchema>;

export const ProfilePasswordCard = () => {
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { mutate: updatePassword, isPending } = useUpdateProfilePassword();

  const form = useForm<UpdatePasswordValues>({
    resolver: zodResolver(updatePasswordSchema),
    defaultValues: {
      new_password: "",
      new_password_confirmation: "",
    },
  });

  const handleSubmit = (values: UpdatePasswordValues) => {
    updatePassword(values, {
      onSuccess: (res) => {
        toast.success(res.message || "تم تغيير كلمة المرور بنجاح");
        form.reset();
        setShowNew(false);
        setShowConfirm(false);
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر تغيير كلمة المرور");
      },
    });
  };

  return (
    <div
      className="bg-card border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-5"
      dir="rtl"
    >
      {/* Card Header matching Figma (243:12871) */}
      <div className="flex items-center gap-3 pb-4 border-b border-border/70">
        <div className="size-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
          <KeyRound className="size-5" />
        </div>
        <div className="text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            تغيير كلمة المرور
          </h3>
          <p className="text-xs text-muted-foreground">
            أدخل كلمة مرور جديدة وتأكيدها لتحديث أمان حسابك
          </p>
        </div>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className="space-y-5 min-w-0"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="new_password"
              render={({ field }) => (
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    كلمة المرور الجديدة <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showNew ? "text" : "password"}
                        disabled={isPending}
                        placeholder="أدخل 8 أحرف على الأقل"
                        dir="ltr"
                        className="h-11 pl-10 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border text-right"
                      />
                      <Lock className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setShowNew((prev) => !prev)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label={
                          showNew ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                        }
                      >
                        {showNew ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="new_password_confirmation"
              render={({ field }) => (
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    تأكيد كلمة المرور الجديدة{" "}
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type={showConfirm ? "text" : "password"}
                        disabled={isPending}
                        placeholder="أعد كتابة كلمة المرور الجديدة"
                        dir="ltr"
                        className="h-11 pl-10 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border text-right"
                      />
                      <Lock className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((prev) => !prev)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label={
                          showConfirm ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                        }
                      >
                        {showConfirm ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow-xs cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin ml-2" />
                <span>جاري تحديث كلمة المرور...</span>
              </>
            ) : (
              <span>تغيير كلمة المرور</span>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
};
