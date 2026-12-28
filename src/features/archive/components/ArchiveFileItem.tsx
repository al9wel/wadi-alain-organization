import {
  Calendar,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Presentation,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { ArchiveFile } from "@/types";
import type { ArchiveViewMode } from "./ArchiveToolbar";
import { ArchiveThumbnailImage } from "./ArchiveThumbnailImage";
import { FileActions } from "./FileActions";
import {
  getArchiveFileKind,
  getArchiveFileTypeLabel,
  isInlinePreviewableKind,
} from "../utils/fileHelpers";
import { cn } from "@/lib/utils";

const MAX_FALLBACK_IMAGE_BYTES = 250 * 1024; // Never download >250 KB originals just for a cover tile

function getExtensionBadgeStyle(extension?: string | null) {
  const ext = (extension ?? "").toLowerCase();
  if (ext === "pdf") {
    return {
      label: "PDF",
      bg: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900/50",
      Icon: FileText,
    };
  }
  if (["xls", "xlsx", "csv"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      bg: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900/50",
      Icon: FileSpreadsheet,
    };
  }
  if (["ppt", "pptx"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      bg: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900/50",
      Icon: Presentation,
    };
  }
  if (["doc", "docx"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      bg: "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200/70 dark:border-blue-900/50",
      Icon: FileText,
    };
  }
  if (["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"].includes(ext)) {
    return {
      label: ext.toUpperCase(),
      bg: "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200/70 dark:border-purple-900/50",
      Icon: ImageIcon,
    };
  }
  return {
    label: ext ? ext.toUpperCase().slice(0, 4) : "FILE",
    bg: "bg-secondary text-primary border-border",
    Icon: FileText,
  };
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("ar-YE", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function resolveCoverThumbnailSrc(file: ArchiveFile, isImage: boolean): string | null {
  if (!isImage) return null;
  if (file.thumbnail_url) return file.thumbnail_url;

  const isSvg = (file.extension ?? "").toLowerCase() === "svg";
  if ((isSvg || file.size_bytes <= MAX_FALLBACK_IMAGE_BYTES) && file.view_url) {
    return file.view_url;
  }

  return null;
}

interface ArchiveFileItemProps {
  file: ArchiveFile;
  viewMode: ArchiveViewMode;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (fileId: number) => void;
  onPreview: (file: ArchiveFile) => void;
  onRename: (file: ArchiveFile) => void;
  onMove: (file: ArchiveFile) => void;
  onShare: (file: ArchiveFile) => void;
  onDelete: (file: ArchiveFile) => void;
}

export function ArchiveFileItem({
  file,
  viewMode,
  selectable = false,
  selected = false,
  onToggleSelect,
  onPreview,
  onRename,
  onMove,
  onShare,
  onDelete,
}: ArchiveFileItemProps) {
  const kind = getArchiveFileKind(file.extension, file.mime_type);
  const typeLabel = getArchiveFileTypeLabel(file.extension, file.mime_type);
  const canPreviewInline = isInlinePreviewableKind(kind);
  const badge = getExtensionBadgeStyle(file.extension);
  const Icon = badge.Icon;
  const downloadHref = file.download_url || file.view_url || "";
  const thumbnailSrc = resolveCoverThumbnailSrc(file, kind === "image");

  if (viewMode === "grid") {
    const iconBadge = (
      <div
        className={cn(
          "size-14 rounded-xl border flex flex-col items-center justify-center gap-0.5 shrink-0",
          badge.bg
        )}
      >
        <Icon className="size-5" />
        <span className="text-[9px] font-black tracking-wider">
          {badge.label}
        </span>
      </div>
    );

    return (
      <div
        className={cn(
          "group rounded-2xl border transition-all p-4 flex flex-col justify-between gap-3 [content-visibility:auto]",
          selected
            ? "border-primary/60 bg-primary/[0.04] ring-1 ring-primary/30 shadow-xs"
            : "border-border bg-card hover:border-primary/45 hover:bg-primary/[0.02] hover:shadow-sm"
        )}
      >
        <div className="space-y-3">
          {/* Visual Tile + Actions */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 shrink-0">
              {selectable && onToggleSelect && (
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="pt-0.5 shrink-0"
                >
                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => onToggleSelect(file.id)}
                    aria-label={`تحديد ${file.original_name}`}
                    className="size-4.5 rounded-md cursor-pointer"
                  />
                </div>
              )}
              <div
                onClick={() => onPreview(file)}
                className="cursor-pointer shrink-0"
              >
                {thumbnailSrc ? (
                  <ArchiveThumbnailImage
                    src={thumbnailSrc}
                    alt={file.original_name}
                    className="size-14 rounded-xl"
                    fallback={iconBadge}
                  />
                ) : (
                  iconBadge
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
                {file.size_human}
              </span>
              <FileActions
                file={file}
                onPreview={onPreview}
                onRename={onRename}
                onMove={onMove}
                onShare={onShare}
                onDelete={onDelete}
              />
            </div>
          </div>

          <div
            onClick={() => onPreview(file)}
            className="cursor-pointer space-y-1 text-right"
          >
            <h3
              className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors truncate"
              title={file.original_name}
            >
              {file.original_name}
            </h3>
            <p className="text-[11px] font-semibold text-muted-foreground/90 truncate">
              {typeLabel}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {file.uploader?.name ? `بواسطة ${file.uploader.name}` : "ملف مؤرشف"}{" "}
              · {formatDate(file.created_at)}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-border/60 flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!file.view_url && !downloadHref}
            onClick={() => onPreview(file)}
            className="flex-1 h-8 rounded-xl border-border font-bold text-xs gap-1.5 cursor-pointer"
          >
            {canPreviewInline ? (
              <>
                <Eye className="size-3.5" />
                <span>معاينة</span>
              </>
            ) : (
              <>
                <ExternalLink className="size-3.5" />
                <span>فتح / تنزيل</span>
              </>
            )}
          </Button>

          {downloadHref && (
            <a
              href={downloadHref}
              download={file.original_name}
              title="تحميل الملف"
              className="inline-flex items-center justify-center size-8 rounded-xl border border-border bg-background hover:bg-accent text-foreground shadow-sm transition-colors shrink-0"
            >
              <Download className="size-3.5" />
            </a>
          )}
        </div>
      </div>
    );
  }

  /* ── LIST VIEW ── */
  const listIconBadge = (
    <div
      className={cn(
        "size-14 rounded-2xl border flex flex-col items-center justify-center gap-0.5 shrink-0",
        badge.bg
      )}
    >
      <Icon className="size-5" />
      <span className="text-[10px] font-black">{badge.label}</span>
    </div>
  );

  return (
    <div
      className={cn(
        "group rounded-2xl border transition-all p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 [content-visibility:auto]",
        selected
          ? "border-primary/60 bg-primary/[0.04] ring-1 ring-primary/30 shadow-xs"
          : "border-border bg-card hover:border-primary/40 hover:bg-primary/[0.02]"
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {selectable && onToggleSelect && (
          <div onClick={(e) => e.stopPropagation()} className="shrink-0">
            <Checkbox
              checked={selected}
              onCheckedChange={() => onToggleSelect(file.id)}
              aria-label={`تحديد ${file.original_name}`}
              className="size-4.5 rounded-md cursor-pointer"
            />
          </div>
        )}
        <button
          type="button"
          onClick={() => onPreview(file)}
          className="flex items-center gap-4 min-w-0 flex-1 text-right cursor-pointer"
        >
        {thumbnailSrc ? (
          <ArchiveThumbnailImage
            src={thumbnailSrc}
            alt={file.original_name}
            className="size-14 rounded-2xl"
            fallback={listIconBadge}
          />
        ) : (
          listIconBadge
        )}

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center flex-wrap gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-foreground group-hover:text-primary transition-colors truncate">
              {file.original_name}
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
              {typeLabel}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
              {file.size_human}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground font-medium">
            {file.uploader && (
              <span className="inline-flex items-center gap-1.5">
                <UserIcon className="size-3.5 text-muted-foreground/70" />
                <span>{file.uploader.name}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-[#cd9933]" />
              <span>{formatDate(file.created_at)}</span>
            </span>
          </div>
        </div>
      </button>
      </div>

      <div className="flex items-center gap-2 shrink-0 justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!file.view_url && !downloadHref}
          onClick={() => onPreview(file)}
          className="h-10 px-4 rounded-xl border-border font-bold text-xs gap-1.5 cursor-pointer"
        >
          {canPreviewInline ? (
            <>
              <Eye className="size-3.5" />
              <span>معاينة</span>
            </>
          ) : (
            <>
              <ExternalLink className="size-3.5" />
              <span>فتح</span>
            </>
          )}
        </Button>

        {downloadHref && (
          <a
            href={downloadHref}
            download={file.original_name}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs shadow transition-colors"
          >
            <Download className="size-3.5 shrink-0" />
            <span>تحميل</span>
          </a>
        )}

        <FileActions
          file={file}
          onPreview={onPreview}
          onRename={onRename}
          onMove={onMove}
          onShare={onShare}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
}
