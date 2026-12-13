import { useState } from "react";
import { Clock, Eye, EyeOff, Loader2, Lock, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { CreateSharedLinkPayload, ShareResourceType } from "@/types";
import { cn } from "@/lib/utils";

const DURATION_PRESETS = [
  { label: "24 ساعة", hours: 24 },
  { label: "48 ساعة", hours: 48 },
  { label: "7 أيام", hours: 168 },
] as const;

interface ShareLinkFormProps {
  resourceType: ShareResourceType;
  resourceId: number;
  defaultTitle?: string;
  isLoading?: boolean;
  onSubmit: (payload: CreateSharedLinkPayload) => void;
  onCancel: () => void;
}

export function ShareLinkForm({
  resourceType,
  resourceId,
  defaultTitle = "",
  isLoading = false,
  onSubmit,
  onCancel,
}: ShareLinkFormProps) {
  const [title, setTitle] = useState("");
  const [durationPreset, setDurationPreset] = useState<number | "custom">(24);
  const [customHours, setCustomHours] = useState("72");
  const [allowView, setAllowView] = useState(true);
  const [allowDownload, setAllowDownload] = useState(true);
  const [usePassword, setUsePassword] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleToggleView = (checked: boolean) => {
    if (!checked && !allowDownload) {
      setAllowDownload(true);
    }
    setAllowView(checked);
  };

  const handleToggleDownload = (checked: boolean) => {
    if (!checked && !allowView) {
      setAllowView(true);
    }
    setAllowDownload(checked);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const resolvedHours =
      durationPreset === "custom" ? Number(customHours) : durationPreset;

    if (!Number.isInteger(resolvedHours) || resolvedHours < 1 || resolvedHours > 8760) {
      toast.error("مدة المشاركة يجب أن تكون بين ساعة واحدة و 8760 ساعة (سنة).");
      return;
    }

    const trimmedPassword = password.trim();
    if (usePassword && trimmedPassword.length < 4) {
      toast.error("كلمة مرور الرابط يجب ألا تقل عن 4 أحرف.");
      return;
    }

    onSubmit({
      resource_type: resourceType,
      resource_id: resourceId,
      title: title.trim() || null,
      duration_hours: resolvedHours,
      allow_view: allowView,
      allow_download: allowDownload,
      password: usePassword ? trimmedPassword : null,
    });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="space-y-4 pt-1 min-w-0 text-right"
      dir="rtl"
    >
      {/* Optional Title */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-foreground block">
          عنوان المشاركة <span className="text-muted-foreground font-normal">(اختياري)</span>
        </label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isLoading}
          maxLength={255}
          placeholder={defaultTitle ? `مثال: مشاركة ${defaultTitle}` : "عنوان توضيحي للرابط"}
          className="h-10 px-3.5 rounded-xl bg-card border-border text-sm"
        />
      </div>

      {/* Duration Picker */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
          <Clock className="size-3.5 text-[#cd9933]" />
          <span>مدة صلاحية الرابط</span>
        </label>
        <div className="grid grid-cols-4 gap-2">
          {DURATION_PRESETS.map((preset) => (
            <button
              key={preset.hours}
              type="button"
              disabled={isLoading}
              onClick={() => setDurationPreset(preset.hours)}
              className={cn(
                "h-9 rounded-xl border text-xs font-bold transition-colors cursor-pointer",
                durationPreset === preset.hours
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card hover:bg-secondary text-foreground"
              )}
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            disabled={isLoading}
            onClick={() => setDurationPreset("custom")}
            className={cn(
              "h-9 rounded-xl border text-xs font-bold transition-colors cursor-pointer",
              durationPreset === "custom"
                ? "border-primary bg-primary text-primary-foreground shadow-xs"
                : "border-border bg-card hover:bg-secondary text-foreground"
            )}
          >
            مخصّص
          </button>
        </div>

        {durationPreset === "custom" && (
          <div className="flex items-center gap-2 pt-1">
            <Input
              type="number"
              min={1}
              max={8760}
              value={customHours}
              onChange={(e) => setCustomHours(e.target.value)}
              disabled={isLoading}
              className="h-9 px-3 rounded-xl bg-card border-border text-sm w-32"
              dir="ltr"
            />
            <span className="text-xs font-bold text-muted-foreground">
              ساعة (بحد أقصى 8760 ساعة)
            </span>
          </div>
        )}
      </div>

      {/* Permissions Switches */}
      <div className="rounded-2xl border border-border bg-surface-alt/40 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-foreground">
              السماح بالمعاينة والعرض
            </p>
            <p className="text-[11px] text-muted-foreground">
              تمكين المستلم من استعراض المحتوى عبر البوابة
            </p>
          </div>
          <Switch
            checked={allowView}
            disabled={isLoading}
            onCheckedChange={handleToggleView}
          />
        </div>

        <div className="border-t border-border/60 pt-3 flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-foreground">
              السماح بتنزيل الملفات
            </p>
            <p className="text-[11px] text-muted-foreground">
              تمكين المستلم من حفظ نسخة على جهازه
            </p>
          </div>
          <Switch
            checked={allowDownload}
            disabled={isLoading}
            onCheckedChange={handleToggleDownload}
          />
        </div>

        <div className="border-t border-border/60 pt-3 space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-foreground flex items-center gap-1.5">
                <Lock className="size-3.5 text-[#cd9933]" />
                <span>حماية الرابط بكلمة مرور</span>
              </p>
              <p className="text-[11px] text-muted-foreground">
                مطالبة المستلم بإدخال كلمة سر قبل فتح الرابط
              </p>
            </div>
            <Switch
              checked={usePassword}
              disabled={isLoading}
              onCheckedChange={setUsePassword}
            />
          </div>

          {usePassword && (
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                minLength={4}
                maxLength={100}
                placeholder="أدخل كلمة المرور (4 أحرف على الأقل)"
                className="h-10 pr-3.5 pl-10 rounded-xl bg-card border-border text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Submit Actions */}
      <div className="flex items-center justify-end gap-2.5 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={onCancel}
          className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
        >
          إلغاء
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="h-10 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm gap-2 shadow-xs cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>جاري توليد الرابط...</span>
            </>
          ) : (
            <>
              <Share2 className="size-4" />
              <span>توليد رابط المشاركة</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
