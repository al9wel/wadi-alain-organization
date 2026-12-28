import { useState } from "react";
import axios from "axios";
import {
  AlertTriangle,
  Clock,
  DatabaseBackup,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useCreateBackup } from "../hooks/useCreateBackup";
import { useRestoreBackup } from "../hooks/useRestoreBackup";

interface BackupSettingsCardProps {
  scheduleTime: string;
  onScheduleTimeChange: (value: string) => void;
  canUpdateSettings: boolean;
  isSavingSettings?: boolean;
}

interface UnchangedBackupWarning {
  message: string;
  lastBackupAt: string | null;
}

export function BackupSettingsCard({
  scheduleTime,
  onScheduleTimeChange,
  canUpdateSettings,
  isSavingSettings = false,
}: BackupSettingsCardProps) {
  const { user } = useAuth();
  const hasCreatePermission = usePermission(ACTIONS.BACKUPS_CREATE);
  const hasRestorePermission = usePermission(ACTIONS.BACKUPS_RESTORE);

  const canCreateBackup = Boolean(user?.isSuperAdmin) && hasCreatePermission;
  const canRestoreBackup = Boolean(user?.isSuperAdmin) && hasRestorePermission;

  const { mutate: createBackup, isPending: isCreating } = useCreateBackup();
  const { mutate: restoreBackup, isPending: isRestoring } = useRestoreBackup();

  const [unchangedWarning, setUnchangedWarning] =
    useState<UnchangedBackupWarning | null>(null);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);

  const isBusy = isCreating || isRestoring;

  const handleCreateBackup = (confirm: boolean) => {
    createBackup(
      { confirm },
      {
        onSuccess: (res) => {
          setUnchangedWarning(null);
          toast.success(
            res.message ||
              "تم إرسال طلب إنشاء النسخة الاحتياطية بنجاح وسيتم تنفيذها في الخلفية."
          );
        },
        onError: (err: Error) => {
          if (axios.isAxiosError(err) && err.response?.status === 409) {
            const payload = err.response.data as {
              message?: string;
              errors?: {
                code?: string;
                requires_confirmation?: boolean;
                last_backup_at?: string | null;
              };
            };
            if (
              payload?.errors?.code === "BACKUP_UNCHANGED" ||
              payload?.errors?.requires_confirmation
            ) {
              setUnchangedWarning({
                message:
                  payload.message ||
                  "لا توجد تغييرات جديدة منذ آخر نسخة احتياطية. هل تريد إنشاء نسخة جديدة على أي حال؟",
                lastBackupAt: payload.errors?.last_backup_at ?? null,
              });
              return;
            }
          }
          toast.error(err.message || "تعذر إنشاء النسخة الاحتياطية");
        },
      }
    );
  };

  const handleConfirmRestore = () => {
    restoreBackup(
      { confirm: true },
      {
        onSuccess: (res) => {
          setIsRestoreDialogOpen(false);
          toast.success(
            res.message ||
              "تم إرسال طلب استعادة النسخة الاحتياطية بنجاح وسيتم تنفيذها في الخلفية."
          );
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر استعادة النسخة الاحتياطية");
        },
      }
    );
  };

  return (
    <>
      <section
        className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-2"
        dir="rtl"
      >
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
              <DatabaseBackup className="size-5" />
            </div>
            <div className="text-right">
              <h2 className="text-base sm:text-lg font-extrabold text-foreground">
                النسخ الاحتياطي
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                جدولة النسخ الاحتياطي اليومي وإنشاء أو استعادة النسخة الاحتياطية يدوياً
              </p>
            </div>
          </div>

          {!user?.isSuperAdmin && (
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
              الإنشاء والاستعادة للسوبر أدمن فقط
            </span>
          )}
        </div>

        {/* Row 1: Automatic daily backup schedule time */}
        <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-right">
            <p className="text-sm font-extrabold text-foreground flex items-center gap-2">
              <Clock className="size-4 text-[#cd9933] shrink-0" />
              <span>توقيت النسخ الاحتياطي التلقائي</span>
            </p>
            <p className="text-xs text-muted-foreground">
              الوقت اليومي لتنفيذ النسخ الاحتياطي التلقائي (بصيغة 24 ساعة — يُحفظ مع زر «حفظ التغييرات» بالأعلى)
            </p>
          </div>

          <div className="w-full sm:w-[210px] shrink-0">
            <Input
              type="time"
              dir="ltr"
              value={scheduleTime}
              disabled={!canUpdateSettings || isSavingSettings}
              onChange={(e) => onScheduleTimeChange(e.target.value)}
              aria-label="توقيت النسخ الاحتياطي التلقائي"
              className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold text-center"
            />
          </div>
        </div>

        {/* Row 2: Manual backup & restore actions (Super Admin + permissions) */}
        {(canCreateBackup || canRestoreBackup) && (
          <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-right">
              <p className="text-sm font-extrabold text-foreground">
                النسخ الاحتياطي اليدوي والاستعادة
              </p>
              <p className="text-xs text-muted-foreground">
                تُنفَّذ عمليات النسخ الاحتياطي والاستعادة في الخلفية عبر طابور المعالجة (Queue)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {canCreateBackup && (
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleCreateBackup(false)}
                  className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm gap-2 cursor-pointer"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>جاري الإرسال...</span>
                    </>
                  ) : (
                    <>
                      <DatabaseBackup className="size-4" />
                      <span>إنشاء نسخة احتياطية الآن</span>
                    </>
                  )}
                </Button>
              )}

              {canRestoreBackup && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => setIsRestoreDialogOpen(true)}
                  className="h-10 px-4 rounded-xl border-rose-300 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-xs sm:text-sm gap-2 cursor-pointer"
                >
                  {isRestoring ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>جاري الاستعادة...</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw className="size-4" />
                      <span>استعادة أحدث نسخة</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Unchanged Backup Confirmation Dialog (409 BACKUP_UNCHANGED) */}
      <Dialog
        open={Boolean(unchangedWarning)}
        onOpenChange={(next) => {
          if (!next && !isCreating) setUnchangedWarning(null);
        }}
      >
        <DialogContent className="sm:max-w-[480px] p-6 sm:p-7 rounded-3xl" dir="rtl">
          <DialogHeader className="text-right space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="size-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <AlertTriangle className="size-6" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-extrabold text-foreground">
                  لا توجد تغييرات جديدة
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  تأكيد إنشاء نسخة احتياطية إضافية
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-2 text-right">
            <div className="rounded-2xl border border-amber-300/60 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/30 p-4 space-y-1.5 text-xs sm:text-sm text-foreground leading-relaxed">
              <p className="font-medium">{unchangedWarning?.message}</p>
              {unchangedWarning?.lastBackupAt && (
                <p className="text-xs text-muted-foreground">
                  آخر نسخة احتياطية:{" "}
                  <span className="font-bold text-foreground" dir="ltr">
                    {new Date(unchangedWarning.lastBackupAt).toLocaleString("ar-YE")}
                  </span>
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isCreating}
                onClick={() => setUnchangedWarning(null)}
                className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                disabled={isCreating}
                onClick={() => handleCreateBackup(true)}
                className="h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm gap-2 cursor-pointer"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>جاري الإنشاء...</span>
                  </>
                ) : (
                  <span>إنشاء نسخة جديدة على أي حال</span>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Restore Latest Backup Confirmation Dialog */}
      <Dialog
        open={isRestoreDialogOpen}
        onOpenChange={(next) => {
          if (!next && !isRestoring) setIsRestoreDialogOpen(false);
        }}
      >
        <DialogContent className="sm:max-w-[480px] p-6 sm:p-7 rounded-3xl" dir="rtl">
          <DialogHeader className="text-right space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="size-12 rounded-2xl bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                <AlertTriangle className="size-6" />
              </div>
              <div>
                <DialogTitle className="text-lg sm:text-xl font-extrabold text-foreground">
                  تأكيد استعادة أحدث نسخة احتياطية
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                  عملية حساسة لا يمكن التراجع عنها
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-2 text-right">
            <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-4 text-xs sm:text-sm text-foreground leading-relaxed font-medium">
              سيتم استعادة أحدث نسخة احتياطية محفوظة في الخلفية، وسيؤدي ذلك إلى استبدال البيانات الحالية ببيانات النسخة الاحتياطية. هل أنت متأكد من المتابعة؟
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={isRestoring}
                onClick={() => setIsRestoreDialogOpen(false)}
                className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isRestoring}
                onClick={handleConfirmRestore}
                className="h-10 px-5 rounded-xl font-bold text-xs sm:text-sm gap-2 cursor-pointer"
              >
                {isRestoring ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>جاري الاستعادة...</span>
                  </>
                ) : (
                  <span>تأكيد الاستعادة الآن</span>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
