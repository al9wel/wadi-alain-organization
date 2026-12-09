import { useState } from "react";
import {
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Loader2,
  Presentation,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ArchiveFile } from "@/types";
import {
  getArchiveFileKind,
  getArchiveFileTypeLabel,
  type ArchiveFileKind,
} from "../utils/fileHelpers";
import { cn } from "@/lib/utils";

interface FilePreviewDialogProps {
  file: ArchiveFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function getFileCardAccent(kind: ArchiveFileKind) {
  if (kind === "word") {
    return {
      Icon: FileText,
      boxClass:
        "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200/70 dark:border-blue-900/50",
    };
  }
  if (kind === "powerpoint") {
    return {
      Icon: Presentation,
      boxClass:
        "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900/50",
    };
  }
  if (kind === "excel") {
    return {
      Icon: FileSpreadsheet,
      boxClass:
        "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900/50",
    };
  }
  return {
    Icon: FileText,
    boxClass: "bg-secondary text-primary border-border",
  };
}

export function FilePreviewDialog({
  file,
  open,
  onOpenChange,
}: FilePreviewDialogProps) {
  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);

  if (!file) return null;

  const viewUrl = file.view_url || "";
  const downloadUrl = file.download_url || viewUrl;
  const kind = getArchiveFileKind(file.extension, file.mime_type);
  const typeLabel = getArchiveFileTypeLabel(file.extension, file.mime_type);
  const pdfEmbedUrl = viewUrl ? `${viewUrl}#toolbar=1&navpanes=0&view=FitH` : "";
  const isMediaLoaded = loadedUrl === viewUrl;
  const accent = getFileCardAccent(kind);
  const CardIcon = accent.Icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "w-[calc(100%-2rem)] p-5 sm:p-6 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          kind === "image" || kind === "pdf"
            ? "sm:max-w-[880px]"
            : "sm:max-w-[540px]"
        )}
        dir="rtl"
      >
        <DialogHeader className="min-w-0 pl-10 text-right space-y-1">
          <DialogTitle
            className="text-base sm:text-lg font-extrabold text-foreground truncate"
            title={file.original_name}
          >
            {file.original_name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground truncate">
            {typeLabel} · {file.size_human}
            {file.uploader?.name ? ` · رُفع بواسطة ${file.uploader.name}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-4 pt-1">
          {!viewUrl && !downloadUrl ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center text-xs text-muted-foreground">
              رابط الملف غير متوفر حالياً.
            </div>
          ) : kind === "image" ? (
            <div className="relative flex items-center justify-center rounded-2xl bg-surface-alt/60 border border-border p-3 min-h-[260px] max-h-[68vh] overflow-hidden">
              {!isMediaLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10 bg-surface-alt/50 backdrop-blur-[2px]">
                  {file.thumbnail_url && (
                    <img
                      src={file.thumbnail_url}
                      alt=""
                      aria-hidden="true"
                      className="max-h-[55vh] max-w-full rounded-xl object-contain opacity-60 blur-[2px]"
                    />
                  )}
                  <div className="absolute inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-card/90 border border-border shadow-sm text-xs font-bold text-foreground">
                    <Loader2 className="size-3.5 animate-spin text-primary" />
                    <span>جاري تحميل الصورة الأصلية...</span>
                  </div>
                </div>
              )}
              <img
                src={viewUrl}
                alt={file.original_name}
                decoding="async"
                onLoad={() => setLoadedUrl(viewUrl)}
                className={cn(
                  "max-h-[62vh] max-w-full rounded-xl object-contain transition-opacity duration-200",
                  isMediaLoaded ? "opacity-100" : "opacity-0"
                )}
              />
            </div>
          ) : kind === "pdf" ? (
            <div className="relative rounded-2xl border border-border bg-white overflow-hidden h-[68vh]">
              {!isMediaLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-surface-alt/80 z-10">
                  <Loader2 className="size-7 animate-spin text-primary" />
                  <p className="text-xs font-bold text-muted-foreground">
                    جاري فتح مستند PDF...
                  </p>
                </div>
              )}
              {open && pdfEmbedUrl && (
                <iframe
                  src={pdfEmbedUrl}
                  title={file.original_name}
                  onLoad={() => setLoadedUrl(viewUrl)}
                  className="w-full h-full border-0"
                />
              )}
            </div>
          ) : (
            /* Word, PowerPoint, Excel & other non-inline files: instant card, zero in-app loading */
            <div className="rounded-2xl border border-border bg-surface-alt/40 p-6 text-center space-y-4">
              <div
                className={cn(
                  "size-16 mx-auto rounded-2xl border flex flex-col items-center justify-center gap-1",
                  accent.boxClass
                )}
              >
                <CardIcon className="size-7" />
                {file.extension && (
                  <span className="text-[10px] font-black uppercase">
                    {file.extension}
                  </span>
                )}
              </div>

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-extrabold text-foreground [overflow-wrap:anywhere]">
                  {file.original_name}
                </p>
                <p className="text-xs font-semibold text-muted-foreground">
                  {typeLabel} · الحجم: {file.size_human}
                </p>
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
                يُفتح هذا النوع من الملفات في صفحة مستقلة أو عبر التنزيل المباشر
                لضمان سرعة التصفّح والحفاظ على تنسيق المستند الأصلي.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5">
            {viewUrl && (
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-border bg-background hover:bg-accent text-foreground font-bold text-xs shadow-sm transition-colors"
              >
                <ExternalLink className="size-3.5 shrink-0" />
                <span>فتح في صفحة مستقلة</span>
              </a>
            )}

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={file.original_name}
                className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs shadow transition-colors"
              >
                <Download className="size-3.5 shrink-0" />
                <span>تنزيل الملف</span>
              </a>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
