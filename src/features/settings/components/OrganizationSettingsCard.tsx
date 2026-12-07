import { useRef, useState } from "react";
import { Building2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import logoImg from "@/assets/logo.png";

const MAX_LOGO_SIZE = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/svg+xml", "image/webp"];

interface OrganizationSettingsCardProps {
  disabled?: boolean;
}

export function OrganizationSettingsCard({
  disabled = false,
}: OrganizationSettingsCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(logoImg);
  const [orgNameAr, setOrgNameAr] = useState("مؤسسة وادي العين للتنمية الاجتماعية");
  const [orgNameEn, setOrgNameEn] = useState("Wadi Al-Ain Development Organization");
  const [officialEmail, setOfficialEmail] = useState("info@wadialain.org");
  const [officialPhone, setOfficialPhone] = useState("+967 5 000 000");
  const [website, setWebsite] = useState("https://wadialain.org");
  const [city, setCity] = useState("حضرموت - وادي العين");
  const [address, setAddress] = useState("وادي العين، محافظة حضرموت، الجمهورية اليمنية");
  const [licenseNumber, setLicenseNumber] = useState("NGO-YE-2024-001");

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      toast.error("صيغة الشعار غير مدعومة. المسموح: PNG أو SVG أو WEBP");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      toast.error("حجم الشعار يجب ألا يتجاوز 2 ميجابايت");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <section
      className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6"
      dir="rtl"
    >
      {/* Card Head matching Figma (299:12802) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
            <Building2 className="size-5" />
          </div>
          <div className="text-right">
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              بيانات المؤسسة
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              الاسم والشعار وبيانات التواصل الرسمية
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
          سيتم الربط بالخادم قريباً
        </span>
      </div>

      {/* Logo Row matching Figma (299:12808) */}
      <div className="rounded-2xl border border-border bg-surface-alt/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="size-[72px] rounded-2xl border border-border bg-card flex items-center justify-center p-2 shrink-0 overflow-hidden">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="شعار المؤسسة"
                className="size-full object-contain"
              />
            ) : (
              <Building2 className="size-7 text-muted-foreground/50" />
            )}
          </div>
          <div className="text-right space-y-1 min-w-0">
            <p className="text-sm font-extrabold text-foreground">
              شعار المؤسسة
            </p>
            <p className="text-xs text-muted-foreground">
              PNG أو SVG بخلفية شفافة · حتى 2 MB
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/webp"
            onChange={handleLogoChange}
            className="hidden"
            disabled={disabled}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="h-10 px-4 rounded-xl border-border bg-card font-bold text-xs gap-2 cursor-pointer"
          >
            <Upload className="size-4" />
            <span>تغيير الشعار</span>
          </Button>
          {logoPreview && (
            <Button
              type="button"
              variant="ghost"
              disabled={disabled}
              onClick={() => setLogoPreview(null)}
              className="h-10 px-3.5 rounded-xl bg-[#faebe9] hover:bg-[#f5d5d1] dark:bg-red-950/40 text-[#8c2a22] dark:text-red-400 font-bold text-xs gap-1.5 cursor-pointer"
            >
              <Trash2 className="size-4" />
              <span>إزالة</span>
            </Button>
          )}
        </div>
      </div>

      {/* 4 Rows of 2-column Input Fields matching Figma (299:12822–299:13615) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-name-ar" className="text-xs font-bold text-foreground">
            اسم المؤسسة (بالعربية)
          </Label>
          <Input
            id="org-name-ar"
            value={orgNameAr}
            onChange={(e) => setOrgNameAr(e.target.value)}
            disabled={disabled}
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-name-en" className="text-xs font-bold text-foreground">
            اسم المؤسسة (بالإنجليزية)
          </Label>
          <Input
            id="org-name-en"
            value={orgNameEn}
            onChange={(e) => setOrgNameEn(e.target.value)}
            disabled={disabled}
            dir="ltr"
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm text-right"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-email" className="text-xs font-bold text-foreground">
            البريد الإلكتروني الرسمي
          </Label>
          <Input
            id="org-email"
            type="email"
            value={officialEmail}
            onChange={(e) => setOfficialEmail(e.target.value)}
            disabled={disabled}
            dir="ltr"
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm text-right"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-phone" className="text-xs font-bold text-foreground">
            رقم الهاتف الرسمي
          </Label>
          <Input
            id="org-phone"
            value={officialPhone}
            onChange={(e) => setOfficialPhone(e.target.value)}
            disabled={disabled}
            dir="ltr"
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm text-right"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-website" className="text-xs font-bold text-foreground">
            الموقع الإلكتروني
          </Label>
          <Input
            id="org-website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            disabled={disabled}
            dir="ltr"
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm text-right"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-city" className="text-xs font-bold text-foreground">
            المدينة / المحافظة
          </Label>
          <Input
            id="org-city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            disabled={disabled}
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-address" className="text-xs font-bold text-foreground">
            العنوان التفصيلي
          </Label>
          <Input
            id="org-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            disabled={disabled}
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm"
          />
        </div>

        <div className="space-y-1.5 text-right">
          <Label htmlFor="org-license" className="text-xs font-bold text-foreground">
            رقم الترخيص / التسجيل
          </Label>
          <Input
            id="org-license"
            value={licenseNumber}
            onChange={(e) => setLicenseNumber(e.target.value)}
            disabled={disabled}
            dir="ltr"
            className="h-11 rounded-xl bg-surface-alt/40 border-border text-sm text-right"
          />
        </div>
      </div>
    </section>
  );
}
