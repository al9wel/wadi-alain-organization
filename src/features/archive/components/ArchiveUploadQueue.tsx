import {
  CheckCircle2,
  CloudUpload,
  Loader2,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UploadFileStepStatus } from "../hooks/useUploadArchiveFiles";
import { cn } from "@/lib/utils";

export interface QueuedUploadItem {
  id: string;
  file: File;
  progress: number;
  status: UploadFileStepStatus;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface ArchiveUploadQueueProps {
  items: QueuedUploadItem[];
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onStartUpload: () => void;
  canStart: boolean;
  isUploading: boolean;
}

export function ArchiveUploadQueue({
  items,
  onRemoveItem,
  onClearAll,
  onStartUpload,
  canStart,
  isUploading,
}: ArchiveUploadQueueProps) {
  return (
    <div
      className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-5"
      dir="rtl"
    >
      {/* Queue Header matching Figma (43:13327) */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-base font-extrabold text-foreground">
            الملفات المحدّدة للرفع
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-secondary text-primary text-xs font-extrabold">
            {items.length}
          </span>
        </div>

        {items.length > 0 && !isUploading && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-xs font-bold text-destructive hover:underline cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            <span>مسح الكل</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface-alt/40 py-10 px-4 text-center text-xs text-muted-foreground">
          لم يتم تحديد أي ملفات بعد. اختر ملفاً واحداً أو أكثر من منطقة الرفع بالأعلى.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const ext =
              item.file.name.split(".").pop()?.toUpperCase().slice(0, 4) || "FILE";
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-border bg-surface-alt/40 p-3.5 flex items-center gap-3.5"
              >
                {/* Extension Badge */}
                <div className="size-12 rounded-xl bg-secondary text-primary font-black text-[11px] flex items-center justify-center shrink-0">
                  {ext}
                </div>

                {/* Name + Size + Progress */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex items-center gap-2">
                      <p
                        className="text-xs sm:text-sm font-extrabold text-foreground truncate"
                        title={item.file.name}
                      >
                        {item.file.name}
                      </p>
                      <span className="text-[11px] text-muted-foreground font-mono shrink-0">
                        {formatSize(item.file.size)}
                      </span>
                    </div>

                    {/* Status Pill */}
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0",
                        item.status === "done" &&
                          "bg-[#e8f5ee] dark:bg-emerald-950/40 text-[#1b7a4b] dark:text-emerald-400",
                        item.status === "error" &&
                          "bg-[#fcebea] dark:bg-red-950/40 text-[#c23b2b] dark:text-red-400",
                        (item.status === "uploading" ||
                          item.status === "confirming") &&
                          "bg-secondary text-primary",
                        item.status === "queued" &&
                          "bg-card border border-border text-muted-foreground"
                      )}
                    >
                      {item.status === "done" && (
                        <>
                          <CheckCircle2 className="size-3" />
                          <span>تم الرفع</span>
                        </>
                      )}
                      {item.status === "error" && (
                        <>
                          <XCircle className="size-3" />
                          <span>فشل الرفع</span>
                        </>
                      )}
                      {item.status === "uploading" && <span>{item.progress}%</span>}
                      {item.status === "confirming" && <span>جاري الحفظ...</span>}
                      {item.status === "queued" && <span>جاهز للرفع</span>}
                    </span>
                  </div>

                  {/* Progress Track */}
                  <div className="h-1.5 w-full rounded-full bg-border/70 overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-200",
                        item.status === "done"
                          ? "bg-emerald-500"
                          : item.status === "error"
                            ? "bg-rose-500"
                            : "bg-primary"
                      )}
                      style={{
                        width: `${item.status === "done" ? 100 : item.progress}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Remove button */}
                {!isUploading && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    title="إزالة الملف"
                    className="size-8 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Action */}
      <div className="flex items-center justify-end pt-2 border-t border-border/70">
        <Button
          type="button"
          disabled={!canStart || isUploading}
          onClick={onStartUpload}
          className="h-11 px-6 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 shadow-xs cursor-pointer"
        >
          {isUploading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>جاري الرفع والأرشفة...</span>
            </>
          ) : (
            <>
              <CloudUpload className="size-4" />
              <span>بدء الرفع والأرشفة ({items.length})</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
