import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronLeft, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { usePermission } from "@/hooks/usePermission";
import ErrorState from "@/app/pages/ErrorState";
import type { SystemSettings, UpdateSystemSettingsPayload } from "@/types";
import { useSettings } from "../hooks/useSettings";
import { useUpdateSettings } from "../hooks/useUpdateSettings";
import { AppearanceLanguageCard } from "../components/AppearanceLanguageCard";
import { SecuritySettingsCard } from "../components/SecuritySettingsCard";
import { BackupSettingsCard } from "../components/BackupSettingsCard";

const DEFAULT_SETTINGS: SystemSettings = {
  password_min_length: 8,
  login_max_attempts: 5,
  login_lockout_minutes: 15,
  backup_schedule_time: "02:00",
};

export function SettingsPage() {
  const canUpdateSettings = usePermission(ACTIONS.SETTINGS_UPDATE);
  const { data, isPending, isError, refetch } = useSettings();
  const { mutate: updateSettings, isPending: isSaving } = useUpdateSettings();
  const [draft, setDraft] = useState<Partial<SystemSettings>>({});

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (isPending) {
    return (
      <div className="flex flex-col h-[340px] items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-muted-foreground animate-pulse text-sm">
          جاري جلب إعدادات النظام...
        </p>
      </div>
    );
  }

  const serverSettings: SystemSettings = {
    ...DEFAULT_SETTINGS,
    ...(data?.data ?? {}),
  };
  const currentValues: SystemSettings = {
    password_min_length:
      draft.password_min_length ?? serverSettings.password_min_length,
    login_max_attempts:
      draft.login_max_attempts ?? serverSettings.login_max_attempts,
    login_lockout_minutes:
      draft.login_lockout_minutes ?? serverSettings.login_lockout_minutes,
    backup_schedule_time:
      draft.backup_schedule_time ??
      serverSettings.backup_schedule_time ??
      "02:00",
  };

  const changedPayload: UpdateSystemSettingsPayload = {};
  if (currentValues.password_min_length !== serverSettings.password_min_length) {
    changedPayload.password_min_length = currentValues.password_min_length;
  }
  if (currentValues.login_max_attempts !== serverSettings.login_max_attempts) {
    changedPayload.login_max_attempts = currentValues.login_max_attempts;
  }
  if (
    currentValues.login_lockout_minutes !== serverSettings.login_lockout_minutes
  ) {
    changedPayload.login_lockout_minutes = currentValues.login_lockout_minutes;
  }
  if (
    currentValues.backup_schedule_time !== serverSettings.backup_schedule_time
  ) {
    changedPayload.backup_schedule_time = currentValues.backup_schedule_time;
  }

  const hasChanges = Object.keys(changedPayload).length > 0;

  const handleFieldChange = <K extends keyof SystemSettings>(
    key: K,
    value: SystemSettings[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setDraft({});
  };

  const handleSave = () => {
    if (!hasChanges) {
      toast.info("لا توجد تغييرات جديدة للحفظ");
      return;
    }

    updateSettings(changedPayload, {
      onSuccess: (res) => {
        setDraft({});
        toast.success(res.message || "تم تحديث إعدادات النظام بنجاح");
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر حفظ إعدادات النظام");
      },
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-8" dir="rtl">
      {/* Page Header matching Figma (299:12788) */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5 text-right">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الإدارة
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">الإعدادات</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            الإعدادات
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            تحكّم كامل في اللغة والمظهر والأمان والنسخ الاحتياطي
          </p>
        </div>

        {canUpdateSettings && (
          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            <Button
              type="button"
              variant="outline"
              disabled={!hasChanges || isSaving}
              onClick={handleReset}
              className="h-11 px-4 rounded-2xl border-border bg-card font-bold text-xs sm:text-sm gap-2 cursor-pointer"
            >
              <RotateCcw className="size-4" />
              <span>إلغاء التغييرات</span>
            </Button>

            <Button
              type="button"
              disabled={!hasChanges || isSaving}
              onClick={handleSave}
              className="h-11 px-5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs gap-2 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>جاري الحفظ...</span>
                </>
              ) : (
                <>
                  <Check className="size-4" />
                  <span>حفظ التغييرات</span>
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Card 1: System Language & Appearance Theme */}
      <AppearanceLanguageCard />

      {/* Card 2: Security & Attachments Toggle */}
      <SecuritySettingsCard
        values={currentValues}
        onChange={handleFieldChange}
        canUpdate={canUpdateSettings}
        isSaving={isSaving}
      />

      {/* Card 3: System Backups (schedule, manual create & restore) */}
      <BackupSettingsCard
        scheduleTime={currentValues.backup_schedule_time ?? "02:00"}
        onScheduleTimeChange={(val) =>
          handleFieldChange("backup_schedule_time", val)
        }
        canUpdateSettings={canUpdateSettings}
        isSavingSettings={isSaving}
      />
    </div>
  );
}
