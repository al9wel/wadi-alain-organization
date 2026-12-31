import { Download, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BackupFile } from "@/types";
import { useBackups } from "../hooks/useBackups";
import { useDownloadBackup } from "../hooks/useDownloadBackup";
import { formatBackupDate, formatBackupSize } from "../utils/backupFormat";

interface BackupListProps {
  canRestore: boolean;
  isBusy: boolean;
  onRestore: (backup: BackupFile) => void;
}

export function BackupList({ canRestore, isBusy, onRestore }: BackupListProps) {
  const { data, isLoading, isError, refetch } = useBackups(true);
  const { mutate: download, isPending, variables } = useDownloadBackup();
  const backups = data?.data ?? [];

  const handleDownload = (name: string) => {
    download(name, {
      onError: () => {
        toast.error("تعذر تنزيل النسخة الاحتياطية. حدّث الصفحة وحاول مرة أخرى.");
      },
    });
  };

  return (
    <div className="pt-4 border-t border-border/70 space-y-3">
      <div className="space-y-1 text-right">
        <p className="text-sm font-extrabold text-foreground">النسخ المحفوظة</p>
        <p className="text-xs text-muted-foreground">
          تحتوي النسخة على بيانات المستخدمين والوثائق دون الملفات نفسها، فاحفظها في مكان آمن بعد تنزيلها
        </p>
      </div>

      {isLoading && (
        <div className="space-y-2" aria-label="جاري تحميل النسخ">
          <Skeleton className="h-14 rounded-xl" />
          <Skeleton className="h-14 rounded-xl" />
        </div>
      )}

      {isError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-alt/50 p-4 text-xs sm:text-sm text-foreground">
          <span>تعذر تحميل قائمة النسخ.</span>
          <Button
            type="button"
            variant="outline"
            onClick={() => refetch()}
            className="h-9 px-4 rounded-xl font-bold text-xs cursor-pointer"
          >
            إعادة المحاولة
          </Button>
        </div>
      )}

      {!isLoading && !isError && backups.length === 0 && (
        <p className="rounded-xl border border-border bg-surface-alt/50 p-4 text-xs sm:text-sm text-muted-foreground text-right">
          لا توجد نسخ محفوظة بعد. أنشئ أول نسخة من الزر أعلاه.
        </p>
      )}

      {backups.length > 0 && (
        <ul className="rounded-xl border border-border divide-y divide-border/70 overflow-hidden">
          {backups.map((backup, index) => {
            const date = formatBackupDate(backup.created_at);
            const isDownloading = isPending && variables === backup.name;

            return (
              <li
                key={backup.name}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
              >
                <div className="text-right space-y-0.5">
                  <p className="text-sm font-bold text-foreground flex flex-wrap items-center gap-2">
                    <span>{date}</span>
                    {index === 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-bold">
                        الأحدث
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    الحجم: {formatBackupSize(backup.size_bytes)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleDownload(backup.name)}
                    aria-label={`تنزيل نسخة ${date}`}
                    className="h-9 px-3.5 rounded-xl border-border font-bold text-xs gap-2 cursor-pointer"
                  >
                    {isDownloading ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Download className="size-4" />
                    )}
                    <span>تنزيل</span>
                  </Button>

                  {canRestore && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => onRestore(backup)}
                      aria-label={`استعادة نسخة ${date}`}
                      className="h-9 px-3.5 rounded-xl border-rose-300 dark:border-rose-900/60 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-xs gap-2 cursor-pointer"
                    >
                      <RotateCcw className="size-4" />
                      <span>استعادة</span>
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
