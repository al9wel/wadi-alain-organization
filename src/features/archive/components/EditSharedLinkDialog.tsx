import { useState } from "react";
import { Clock, Eye, EyeOff, Loader2, Lock, SquarePen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { SharedLink, UpdateSharedLinkPayload } from "@/types";
import { useUpdateSharedLink } from "../hooks/useUpdateSharedLink";
import { cn } from "@/lib/utils";

const DURATION_OPTIONS = [
  { label: "إبقاء المدة الحالية", hours: null },
  { label: "+24 ساعة", hours: 24 },
  { label: "+48 ساعة", hours: 48 },
  { label: "+7 أيام", hours: 168 },
] as const;

interface EditSharedLinkDialogProps {
  link: SharedLink | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditSharedLinkForm({
  link,
  onSuccess,
  onCancel,
}: {
  link: SharedLink;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(link.title ?? "");
  const [durationHours, setDurationHours] = useState<number | null>(null);
  const [allowView, setAllowView] = useState(link.allow_view);
  const [allowDownload, setAllowDownload] = useState(link.allow_download);
  const [passwordAction, setPasswordAction] = useState<
    "keep" | "set" | "remove"
  >("keep");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: updateShare, isPending } = useUpdateSharedLink();

  const handleToggleView = (checked: boolean) => {
    if (!checked && !allowDownload) setAllowDownload(true);
    setAllowView(checked);
  };

  const handleToggleDownload = (checked: boolean) => {
    if (!checked && !allowView) setAllowView(true);
    setAllowDownload(checked);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordAction === "set" && newPassword.trim().length < 4) {
      toast.error("كلمة المرور الجديدة يجب ألا تقل عن 4 أحرف.");
      return;
    }

    const payload: UpdateSharedLinkPayload = {
      title: title.trim() || null,
      allow_view: allowView,
      allow_download: allowDownload,
    };

    if (durationHours !== null) {
      payload.duration_hours = durationHours;
    }
    if (passwordAction === "set") {
      payload.password = newPassword.trim();
    } else if (passwordAction === "remove") {
      payload.password = null;
    }

    updateShare(
      { shareUuid: link.id, payload },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث إعدادات رابط المشاركة بنجاح");
          onSuccess();
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث رابط المشاركة");
        },
      }
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 pt-1 min-w-0 text-right"
      dir="rtl"
    >
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-foreground block">
          عنوان المشاركة
        </label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isPending}
          maxLength={255}
          placeholder="عنوان توضيحي للرابط (اختياري)"
          className="h-10 px-3.5 rounded-xl bg-card border-border text-sm"
        />
      </div>

      {/* Extend / Reset Duration */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
          <Clock className="size-3.5 text-[#cd9933]" />
          <span>تحديث مدة الصلاحية (تبدأ من الآن)</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DURATION_OPTIONS.map((opt) => (
            <button
              key={String(opt.hours)}
              type="button"
              disabled={isPending}
              onClick={() => setDurationHours(opt.hours)}
              className={cn(
                "h-9 px-2 rounded-xl border text-[11px] font-bold transition-colors cursor-pointer",
                durationHours === opt.hours
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card hover:bg-secondary text-foreground"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Permissions & Password */}
      <div className="rounded-2xl border border-border bg-surface-alt/40 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-extrabold text-foreground">
            السماح بالمعاينة والعرض
          </span>
          <Switch
            checked={allowView}
            disabled={isPending}
            onCheckedChange={handleToggleView}
          />
        </div>

        <div className="border-t border-border/60 pt-3 flex items-center justify-between gap-3">
          <span className="text-xs sm:text-sm font-extrabold text-foreground">
            السماح بتنزيل الملفات
          </span>
          <Switch
            checked={allowDownload}
            disabled={isPending}
            onCheckedChange={handleToggleDownload}
          />
        </div>

        <div className="border-t border-border/60 pt-3 space-y-2.5">
          <p className="text-xs sm:text-sm font-extrabold text-foreground flex items-center gap-1.5">
            <Lock className="size-3.5 text-[#cd9933]" />
            <span>حماية كلمة المرور</span>
          </p>

          <div className="flex items-center flex-wrap gap-2">
            <button
              type="button"
              disabled={isPending}
              onClick={() => setPasswordAction("keep")}
              className={cn(
                "px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors",
                passwordAction === "keep"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary"
              )}
            >
              الإبقاء كما هي
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setPasswordAction("set")}
              className={cn(
                "px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors",
                passwordAction === "set"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card hover:bg-secondary"
              )}
            >
              {link.password_protected ? "تغيير كلمة المرور" : "تعيين كلمة مرور"}
            </button>
            {link.password_protected && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setPasswordAction("remove")}
                className={cn(
                  "px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors",
                  passwordAction === "remove"
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-border bg-card text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                )}
              >
                إزالة كلمة المرور
              </button>
            )}
          </div>

          {passwordAction === "set" && (
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isPending}
                minLength={4}
                maxLength={100}
                placeholder="أدخل كلمة المرور الجديدة (4 أحرف على الأقل)"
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

      <div className="flex items-center justify-end gap-2.5 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
          className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
        >
          إلغاء
        </Button>
        <Button
          type="submit"
          disabled={isPending}
          className="h-10 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin ml-2" />
              <span>جاري الحفظ...</span>
            </>
          ) : (
            <span>حفظ التعديلات</span>
          )}
        </Button>
      </div>
    </form>
  );
}

export function EditSharedLinkDialog({
  link,
  open,
  onOpenChange,
}: EditSharedLinkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-[540px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <SquarePen className="size-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                تعديل إعدادات رابط المشاركة
              </DialogTitle>
              <DialogDescription
                className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                title={link?.title || link?.resource_name || ""}
              >
                {link?.title || link?.resource_name || "رابط مشاركة"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {link && (
          <EditSharedLinkForm
            key={`edit-share-${link.id}-${open ? "open" : "closed"}`}
            link={link}
            onSuccess={() => onOpenChange(false)}
            onCancel={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
