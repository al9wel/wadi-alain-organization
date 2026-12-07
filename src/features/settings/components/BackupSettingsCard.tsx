import { ArchiveRestore, DatabaseBackup } from "lucide-react";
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

export function BackupSettingsCard() {
  const handleManualBackup = () => {
    toast.info("ميزة النسخ الاحتياطي التلقائي واليدوي سيتم ربطها بالخادم قريباً");
  };

  return (
    <section
      className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-2"
      dir="rtl"
    >
      {/* Card Head matching Figma (299:12988) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
            <ArchiveRestore className="size-5" />
          </div>
          <div className="text-right">
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              النسخ الاحتياطي
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              حماية بيانات الأرشيف واستعادتها
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
          سيتم الربط بالخادم قريباً
        </span>
      </div>

      {/* Row 1: Automatic Backup matching Figma (299:12994) */}
      <div className="py-4 border-t border-border/70 flex items-center justify-between gap-4 opacity-75">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            النسخ الاحتياطي التلقائي
          </p>
          <p className="text-xs text-muted-foreground">
            نسخة كاملة من قاعدة البيانات وبيانات S3
          </p>
        </div>
        <Switch checked disabled aria-label="النسخ الاحتياطي التلقائي" />
      </div>

      {/* Row 2: Frequency & Time matching Figma (299:12999) */}
      <div className="py-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4 opacity-75">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            التكرار والتوقيت
          </p>
          <p className="text-xs text-muted-foreground">
            متى تُنفَّذ النسخة التلقائية
          </p>
        </div>
        <div className="w-full sm:w-[210px] shrink-0">
          <Select value="daily" disabled>
            <SelectTrigger className="h-10 rounded-xl bg-surface-alt/50 border-border text-sm font-bold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem value="daily">يومياً · 02:00 ص</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Row 3: Last Backup matching Figma (299:13006) */}
      <div className="pt-4 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-right">
          <p className="text-sm font-extrabold text-foreground">
            آخر نسخة احتياطية
          </p>
          <p className="text-xs text-muted-foreground">
            اليوم 02:00 ص · الحجم 1.8 GB · ناجحة
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={handleManualBackup}
          className="h-11 px-5 rounded-2xl border-border bg-card hover:bg-surface-alt font-bold text-xs sm:text-sm gap-2 shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <DatabaseBackup className="size-4 text-primary" />
          <span>إنشاء نسخة الآن</span>
        </Button>
      </div>
    </section>
  );
}
