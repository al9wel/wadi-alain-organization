import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useHasAnyPermission, usePermission } from "@/hooks/usePermission";
import { useUiSettings } from "@/hooks/useUiSettings";
import type { SystemSettings } from "@/types";
import { cn } from "@/lib/utils";

const PASSWORD_LENGTH_OPTIONS = [6, 8, 10, 12, 16, 20, 24, 32];
const MAX_ATTEMPTS_OPTIONS = [3, 5, 7, 10, 15, 20];
const LOCKOUT_MINUTE_OPTIONS = [5, 10, 15, 30, 60, 120, 1440];

function formatMinutesLabel(minutes: number): string {
  if (minutes === 60) return "60 دقيقة (ساعة)";
  if (minutes === 120) return "120 دقيقة (ساعتان)";
  if (minutes === 1440) return "1440 دقيقة (24 ساعة)";
  if (minutes <= 10) return `${minutes} دقائق`;
  return `${minutes} دقيقة`;
}

function withCurrentOption(options: number[], current: number): number[] {
  if (options.includes(current)) return options;
  return [...options, current].sort((a, b) => a - b);
}

interface SecuritySettingsCardProps {
  values: SystemSettings;
  onChange: <K extends keyof SystemSettings>(
    key: K,
    value: SystemSettings[K]
  ) => void;
  canUpdate: boolean;
  isSaving?: boolean;
}

export function SecuritySettingsCard({
  values,
  onChange,
  canUpdate,
  isSaving = false,
}: SecuritySettingsCardProps) {
  const { showUserAttachments, setShowUserAttachments } = useUiSettings();
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);
  const canManageAttachmentsToggle = useHasAnyPermission([
    ACTIONS.USERS_VIEW,
    ACTIONS.USER_ATTACHMENTS_VIEW,
    ACTIONS.SETTINGS_UPDATE,
  ]);

  const isDisabled = !canUpdate || isSaving;

  const passwordOptions = withCurrentOption(
    PASSWORD_LENGTH_OPTIONS,
    values.password_min_length
  );
  const attemptsOptions = withCurrentOption(
    MAX_ATTEMPTS_OPTIONS,
    values.login_max_attempts
  );
  const lockoutOptions = withCurrentOption(
    LOCKOUT_MINUTE_OPTIONS,
    values.login_lockout_minutes
  );

  const handleToggleAttachments = (checked: boolean) => {
    setShowUserAttachments(checked);
    toast.success(
      checked
        ? "تم تفعيل تبويب ملحقات المستخدمين وإتاحته في صفحة المستخدمين"
        : "تم إخفاء تبويب ملحقات المستخدمين وتعطيل الوصول إليه"
    );
  };

  return (
    <section
      className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-2"
      dir="rtl"
    >
      {/* Card Head matching Figma (299:12918) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
            <ShieldCheck className="size-5" />
          </div>
          <div className="text-right">
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              الأمان
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              سياسات الدخول وكلمات المرور والجلسات
            </p>
          </div>
        </div>

        {!canUpdate && (
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
            عرض فقط (بدون صلاحية التعديل)
          </span>
        )}
      </div>

      {/* Row 1: User Attachments Toggle (moved from MainPage & matches Figma 299:12929) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-right">
          <div className="flex items-center flex-wrap gap-2">
            <p className="text-sm font-extrabold text-foreground">
              ملحقات المستخدمين
            </p>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold",
                showUserAttachments
                  ? "bg-[#e8f5ee] dark:bg-emerald-950/40 text-[#1b7a4b] dark:text-emerald-400"
                  : "bg-[#fcebea] dark:bg-red-950/40 text-[#c23b2b] dark:text-red-400"
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  showUserAttachments
                    ? "bg-[#1b7a4b] dark:bg-emerald-400"
                    : "bg-[#c23b2b] dark:bg-red-400"
                )}
              />
              {showUserAttachments ? "مفعّل" : "مقفل"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            السماح بإظهار تبويب ملحقات المستخدمين داخل صفحة المستخدمين وإدارة
            المرفقات
          </p>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
          {showUserAttachments && canViewAttachments && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 px-3 rounded-xl border-border font-bold text-xs gap-1.5"
            >
              <Link to={ROUTES.DASHBOARD.USER_ATTACHMENTS}>
                <span>فتح الملحقات</span>
                <ArrowLeft className="size-3.5" />
              </Link>
            </Button>
          )}
          <Switch
            checked={showUserAttachments}
            disabled={!canManageAttachmentsToggle}
            onCheckedChange={handleToggleAttachments}
            aria-label="تفعيل أو إخفاء تبويب ملحقات المستخدمين"
            className="cursor-pointer"
          />
        </div>
      </div>

      {/* Row 2: password_min_length (REAL backend setting — matches Figma 299:12941) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            الحد الأدنى لطول كلمة المرور
          </p>
          <p className="text-xs text-muted-foreground">
            يُطبَّق عند إنشاء وتغيير كلمات المرور (بين 6 و32 خانة)
          </p>
        </div>

        <div className="w-full sm:w-[210px] shrink-0">
          <Select
            value={String(values.password_min_length)}
            onValueChange={(val) =>
              onChange("password_min_length", Number(val))
            }
            disabled={isDisabled}
          >
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {passwordOptions.map((len) => (
                <SelectItem key={len} value={String(len)}>
                  {len <= 10 ? `${len} خانات` : `${len} خانة`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 3: login_max_attempts (REAL backend setting — matches Figma 299:12948) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            محاولات الدخول الفاشلة قبل القفل
          </p>
          <p className="text-xs text-muted-foreground">
            يُقفل الحساب مؤقتاً بعد تجاوز العدد المحدد (بين 1 و20 محاولة)
          </p>
        </div>

        <div className="w-full sm:w-[210px] shrink-0">
          <Select
            value={String(values.login_max_attempts)}
            onValueChange={(val) =>
              onChange("login_max_attempts", Number(val))
            }
            disabled={isDisabled}
          >
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {attemptsOptions.map((count) => (
                <SelectItem key={count} value={String(count)}>
                  {count <= 10 ? `${count} محاولات` : `${count} محاولة`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 4: login_lockout_minutes (REAL backend setting) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            مدة إقفال تسجيل الدخول
          </p>
          <p className="text-xs text-muted-foreground">
            المدة الزمنية لقفل الحساب مؤقتاً بعد فشل محاولات الدخول
          </p>
        </div>

        <div className="w-full sm:w-[210px] shrink-0">
          <Select
            value={String(values.login_lockout_minutes)}
            onValueChange={(val) =>
              onChange("login_lockout_minutes", Number(val))
            }
            disabled={isDisabled}
          >
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              {lockoutOptions.map((mins) => (
                <SelectItem key={mins} value={String(mins)}>
                  {formatMinutesLabel(mins)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 5: Share link expiry (Figma 299:12934 — pending backend support) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-70">
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-2">
            <p className="text-sm font-extrabold text-foreground">
              صلاحية مشاركة الرابط
            </p>
            <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
              قريباً
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            مدة بقاء رابط الملفات عامة بعد عمل مشاركة لرابط الملف
          </p>
        </div>

        <div className="w-full sm:w-[210px] shrink-0">
          <Select value="3" disabled>
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem value="3">3 أيام</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 6: Session timeout (Figma 299:13569 — pending backend support) */}
      <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-70">
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-2">
            <p className="text-sm font-extrabold text-foreground">
              مهلة انتهاء الجلسة
            </p>
            <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
              قريباً
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            تسجيل الخروج تلقائياً بعد فترة عدم نشاط
          </p>
        </div>

        <div className="w-full sm:w-[210px] shrink-0">
          <Select value="30" disabled>
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem value="30">30 دقيقة</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  );
}
