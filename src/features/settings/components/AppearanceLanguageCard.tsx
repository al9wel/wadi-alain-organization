import { BadgeCheck, Check, Globe } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/components/theme/theme-context";
import { cn } from "@/lib/utils";

type ThemeOption = "light" | "dark" | "system";

export function AppearanceLanguageCard() {
  const { theme, setTheme } = useTheme();

  const handleSelectEnglish = () => {
    toast.info("اللغة الإنجليزية ستتوفر قريباً؛ اللغة المعتمدة حالياً هي العربية");
  };

  const themeOptions: Array<{
    value: ThemeOption;
    label: string;
  }> = [
    { value: "light", label: "فاتح" },
    { value: "dark", label: "داكن" },
    { value: "system", label: "تلقائي (حسب النظام)" },
  ];

  return (
    <section
      className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-8"
      dir="rtl"
    >
      {/* Section 1: System Language matching Figma (299:13617) */}
      <div className="space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
            <Globe className="size-5" />
          </div>
          <div className="text-right">
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              لغة النظام
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              اختر لغة النظام المفضلة
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Arabic (Active) */}
          <button
            type="button"
            className="flex items-center justify-between gap-3 rounded-2xl border-2 border-primary bg-primary/[0.03] p-4 text-right transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-11 rounded-xl bg-secondary text-primary flex items-center justify-center text-sm font-extrabold shrink-0">
                AR
              </div>
              <div className="min-w-0">
                <p className="text-sm sm:text-base font-extrabold text-foreground">
                  العربية
                </p>
                <p className="text-xs text-muted-foreground">
                  اتجاه من اليمين إلى اليسار (RTL)
                </p>
              </div>
            </div>
            <div className="size-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <Check className="size-3.5 stroke-[3]" />
            </div>
          </button>

          {/* English (Coming Soon) */}
          <button
            type="button"
            onClick={handleSelectEnglish}
            className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-alt/40 hover:bg-surface-alt p-4 text-right transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-11 rounded-xl bg-muted text-muted-foreground flex items-center justify-center text-sm font-extrabold shrink-0">
                EN
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm sm:text-base font-extrabold text-foreground">
                    English
                  </p>
                  <span className="px-2 py-0.5 rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                    قريباً
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Left-to-right (LTR) layout
                </p>
              </div>
            </div>
            <div className="size-6 rounded-full border border-border bg-card shrink-0" />
          </button>
        </div>
      </div>

      <div className="border-t border-border/70" />

      {/* Section 2: Appearance & Theme matching Figma (299:13616) */}
      <div className="space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="size-11 rounded-2xl bg-secondary text-primary flex items-center justify-center shrink-0">
            <BadgeCheck className="size-5" />
          </div>
          <div className="text-right">
            <h2 className="text-base sm:text-lg font-extrabold text-foreground">
              المظهر والثيم
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              ألوان الواجهة وكثافتها
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {themeOptions.map((option) => {
            const isSelected = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                className={cn(
                  "rounded-2xl border-2 p-3.5 text-right transition-all cursor-pointer space-y-3",
                  isSelected
                    ? "border-primary bg-primary/[0.03] shadow-xs"
                    : "border-border bg-card hover:border-primary/40"
                )}
              >
                {/* Mini Dashboard Wireframe Preview matching Figma */}
                <div
                  className={cn(
                    "relative h-32 w-full rounded-xl border border-border/70 overflow-hidden flex",
                    option.value === "dark"
                      ? "bg-[#151519]"
                      : option.value === "light"
                        ? "bg-[#f8f7f2]"
                        : "bg-[#f8f7f2]"
                  )}
                  dir="ltr"
                >
                  {option.value === "system" && (
                    <div className="absolute inset-y-0 right-0 w-1/2 bg-[#151519] pointer-events-none" />
                  )}

                  {/* Mini Sidebar */}
                  <div
                    className={cn(
                      "w-9 h-full p-2 space-y-2 border-r relative z-10",
                      option.value === "dark"
                        ? "bg-[#1e1e24] border-white/10"
                        : "bg-white border-black/5"
                    )}
                  >
                    <div
                      className={cn(
                        "h-1.5 w-5 rounded-full",
                        option.value === "dark" ? "bg-[#f2be1a]" : "bg-[#020066]"
                      )}
                    />
                    <div className="space-y-1.5 pt-1">
                      <div
                        className={cn(
                          "h-1 w-full rounded-full",
                          option.value === "dark" ? "bg-white/25" : "bg-black/15"
                        )}
                      />
                      <div
                        className={cn(
                          "h-1 w-4/5 rounded-full",
                          option.value === "dark" ? "bg-white/15" : "bg-black/10"
                        )}
                      />
                      <div
                        className={cn(
                          "h-1 w-3/4 rounded-full",
                          option.value === "dark" ? "bg-white/15" : "bg-black/10"
                        )}
                      />
                    </div>
                  </div>

                  {/* Mini Main Canvas */}
                  <div className="flex-1 p-2.5 space-y-2 relative z-10">
                    <div
                      className={cn(
                        "h-2 w-3/4 rounded-full",
                        option.value === "dark" ? "bg-white/20" : "bg-black/12"
                      )}
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {[0, 1, 2].map((idx) => (
                        <div
                          key={idx}
                          className={cn(
                            "h-7 rounded-md border",
                            option.value === "dark"
                              ? "bg-[#222229] border-white/10"
                              : option.value === "system" && idx === 2
                                ? "bg-[#222229] border-white/10"
                                : "bg-white border-black/5"
                          )}
                        />
                      ))}
                    </div>
                    <div
                      className={cn(
                        "h-6 rounded-md border",
                        option.value === "dark"
                          ? "bg-[#222229] border-white/10"
                          : "bg-white/90 border-black/5"
                      )}
                    />
                    <div
                      className={cn(
                        "h-6 rounded-md border",
                        option.value === "dark"
                          ? "bg-[#222229] border-white/10"
                          : "bg-white/90 border-black/5"
                      )}
                    />
                  </div>
                </div>

                {/* Label + Selection Checkbox */}
                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-xs sm:text-sm font-extrabold text-foreground">
                    {option.label}
                  </span>
                  <div
                    className={cn(
                      "size-5 rounded-full flex items-center justify-center transition-colors",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card"
                    )}
                  >
                    {isSelected && <Check className="size-3 stroke-[3]" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
