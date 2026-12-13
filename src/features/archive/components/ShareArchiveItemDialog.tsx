import { useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Lock,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type {
  ArchiveFile,
  ArchiveFolder,
  CreateSharedLinkPayload,
  SharedLink,
} from "@/types";
import { useCreateSharedLink } from "../hooks/useCreateSharedLink";
import { resolvePublicShareUrl } from "../utils/fileHelpers";
import { ShareLinkForm } from "./ShareLinkForm";

export type ShareArchiveTarget =
  | { type: "folder"; item: ArchiveFolder }
  | { type: "file"; item: ArchiveFile };

interface ShareArchiveItemDialogProps {
  target: ShareArchiveTarget | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatExpiryDate(dateStr?: string | null): string {
  if (!dateStr) return "غير محدد";
  return new Date(dateStr).toLocaleString("ar-YE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ShareArchiveItemDialog({
  target,
  open,
  onOpenChange,
}: ShareArchiveItemDialogProps) {
  const [generatedLink, setGeneratedLink] = useState<SharedLink | null>(null);
  const [copied, setCopied] = useState(false);

  const canCreateShare = usePermission(ACTIONS.SHARED_LINKS_CREATE);
  const { mutate: createShare, isPending: isCreating } = useCreateSharedLink();

  const itemName =
    target?.type === "folder" ? target.item.name : target?.item.original_name;

  const handleCloseDialog = (next: boolean) => {
    if (isCreating) return;
    if (!next) {
      setGeneratedLink(null);
      setCopied(false);
    }
    onOpenChange(next);
  };

  const handleCreateSubmit = (payload: CreateSharedLinkPayload) => {
    createShare(payload, {
      onSuccess: (res) => {
        toast.success(res.message || "تم إنشاء رابط المشاركة بنجاح");
        setCopied(false);
        setGeneratedLink(res.data);
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر إنشاء رابط المشاركة");
      },
    });
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("تم نسخ رابط المشاركة إلى الحافظة");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("تعذر النسخ التلقائي — يرجى تحديد الرابط ونسخه يدوياً");
    }
  };

  /* ── POPUP STEP 2: GENERATED ONE-TIME SHARE URL ── */
  if (generatedLink) {
    const shareUrl = resolvePublicShareUrl(generatedLink.share_url);

    return (
      <Dialog open={open} onOpenChange={handleCloseDialog}>
        <DialogContent
          className="sm:max-w-[540px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          dir="rtl"
        >
          <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <CheckCircle2 className="size-6" />
              </div>
              <div className="min-w-0">
                <DialogTitle className="text-xl font-extrabold text-foreground">
                  تم توليد رابط المشاركة
                </DialogTitle>
                <DialogDescription
                  className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                  title={itemName}
                >
                  {itemName}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 pt-1 min-w-0 text-right">
            {/* One-Time Display Warning */}
            <div className="rounded-2xl border border-amber-300/70 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-3.5 flex items-start gap-2.5">
              <AlertTriangle className="size-4.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-xs font-bold text-amber-900 dark:text-amber-200 leading-relaxed">
                تنبيه مهم: لأسباب أمنية يُعرض هذا الرابط{" "}
                <span className="underline">مرة واحدة فقط</span> ولا يمكن إظهاره
                مجدداً بعد إغلاق النافذة — يرجى نسخه الآن.
              </p>
            </div>

            {/* Generated URL Box */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground">رابط المشاركة:</p>
              <div className="rounded-2xl border border-border bg-surface-alt/60 p-3 space-y-2.5">
                <p
                  dir="ltr"
                  className="text-xs font-mono text-foreground select-all [overflow-wrap:anywhere] text-left bg-card border border-border/80 rounded-xl px-3 py-2.5"
                >
                  {shareUrl}
                </p>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => handleCopyUrl(shareUrl)}
                    className="flex-1 h-10 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs gap-1.5 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="size-4" />
                        <span>تم نسخ الرابط!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" />
                        <span>نسخ الرابط</span>
                      </>
                    )}
                  </Button>

                  {shareUrl && (
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border border-border bg-card hover:bg-secondary text-foreground font-bold text-xs shadow-xs transition-colors shrink-0"
                    >
                      <ExternalLink className="size-3.5 shrink-0" />
                      <span>فتح الرابط</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Metadata Pills */}
            <div className="flex items-center flex-wrap gap-2 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-full bg-surface-alt border border-border text-muted-foreground">
                ينتهي: {formatExpiryDate(generatedLink.expires_at)}
              </span>
              {generatedLink.password_protected && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 text-amber-700 dark:text-amber-300">
                  <Lock className="size-3" />
                  <span>محمي بكلمة مرور</span>
                </span>
              )}
              {generatedLink.allow_download && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 text-emerald-700 dark:text-emerald-300">
                  التنزيل مسموح
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/60">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setGeneratedLink(null);
                  setCopied(false);
                }}
                className="h-10 px-3 rounded-xl font-bold text-xs text-muted-foreground hover:text-foreground cursor-pointer"
              >
                إنشاء رابط آخر
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCloseDialog(false)}
                className="h-10 px-6 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
              >
                تم، إغلاق
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  /* ── DIALOG STEP 1: CONFIGURE SHARE SETTINGS ── */
  return (
    <Dialog open={open} onOpenChange={handleCloseDialog}>
      <DialogContent
        className="sm:max-w-[540px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <Share2 className="size-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                {target?.type === "folder" ? "مشاركة المجلد" : "مشاركة الملف"}
              </DialogTitle>
              <DialogDescription
                className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                title={itemName}
              >
                حدد صلاحيات ومدة الرابط لـ «{itemName}»
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {target && canCreateShare ? (
          <ShareLinkForm
            key={`share-form-${target.type}-${target.item.id}-${open ? "open" : "closed"}`}
            resourceType={target.type}
            resourceId={target.item.id}
            defaultTitle={itemName}
            isLoading={isCreating}
            onSubmit={handleCreateSubmit}
            onCancel={() => handleCloseDialog(false)}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-5 text-center text-xs text-muted-foreground">
            ليس لديك صلاحية إنشاء روابط مشاركة جديدة.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
