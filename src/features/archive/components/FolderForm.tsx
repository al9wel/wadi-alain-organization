import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ChevronLeft,
  FolderOpen,
  Globe,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import type { ArchiveBreadcrumbItem } from "@/types";

const MAX_FOLDER_NAME_LENGTH = 150;

const folderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "اسم المجلد مطلوب")
    .max(
      MAX_FOLDER_NAME_LENGTH,
      `اسم المجلد يجب ألا يتجاوز ${MAX_FOLDER_NAME_LENGTH} حرفاً`
    )
    .refine(
      (value) => !/[\\/]|(\.\.)/.test(value),
      'اسم المجلد لا يمكن أن يحتوي على الرموز / أو \\ أو ..'
    ),
});

type FolderFormValues = z.infer<typeof folderSchema>;

interface FolderFormProps {
  mode: "create" | "rename";
  initialName?: string;
  locationBreadcrumbs?: ArchiveBreadcrumbItem[];
  inheritedDepartmentName?: string | null;
  onSubmit: (name: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function FolderForm({
  mode,
  initialName = "",
  locationBreadcrumbs = [],
  inheritedDepartmentName = null,
  onSubmit,
  onCancel,
  isLoading = false,
}: FolderFormProps) {
  const form = useForm<FolderFormValues>({
    resolver: zodResolver(folderSchema),
    defaultValues: {
      name: initialName,
    },
  });

  const nameValue = form.watch("name") ?? "";

  const handleFormSubmit = (values: FolderFormValues) => {
    onSubmit(values.name.trim());
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="space-y-4 pt-1 min-w-0"
        dir="rtl"
      >
        {/* Folder Name Input matching Figma (43:11743) */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1.5 text-right">
              <FormLabel className="text-xs font-bold text-foreground">
                اسم المجلد <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoFocus
                  disabled={isLoading}
                  maxLength={MAX_FOLDER_NAME_LENGTH}
                  placeholder={
                    mode === "create"
                      ? "مثال: عقود الموظفين 2026"
                      : "أدخل الاسم الجديد للمجلد"
                  }
                  className="h-11 px-4 rounded-xl bg-card border-border text-sm"
                />
              </FormControl>
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>لا يُسمح بالرموز / أو \ أو ..</span>
                <span className="font-mono shrink-0" dir="ltr">
                  {nameValue.length} / {MAX_FOLDER_NAME_LENGTH}
                </span>
              </div>
              <FormMessage className="text-xs text-destructive" />
            </FormItem>
          )}
        />

        {/* Location Preview Box matching Figma (43:11747) */}
        {mode === "create" && locationBreadcrumbs.length > 0 && (
          <div className="space-y-1.5 text-right">
            <p className="text-xs font-bold text-foreground">الموقع</p>
            <div className="rounded-xl border border-border bg-surface-alt/60 px-3.5 py-2.5 flex items-center flex-wrap gap-1.5 text-xs font-bold text-foreground">
              <FolderOpen className="size-4 text-[#cd9933] shrink-0" />
              {locationBreadcrumbs.map((crumb, index) => (
                <span key={crumb.id} className="inline-flex items-center gap-1.5">
                  {index > 0 && (
                    <ChevronLeft className="size-3.5 text-muted-foreground/70 shrink-0" />
                  )}
                  <span
                    className={
                      index === locationBreadcrumbs.length - 1
                        ? "text-primary"
                        : "text-muted-foreground"
                    }
                  >
                    {crumb.name}
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Access Scope / Inheritance Card matching Figma (43:11755) */}
        {mode === "create" && (
          <div className="rounded-2xl border border-border/80 bg-surface-alt/40 p-3.5 flex items-start gap-3 text-right">
            <div className="size-9 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0 mt-0.5">
              {inheritedDepartmentName ? (
                <ShieldCheck className="size-4.5" />
              ) : (
                <Globe className="size-4.5 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-foreground">
                {inheritedDepartmentName
                  ? "وراثة صلاحيات القسم تلقائياً"
                  : "مجلد عام بدون قسم"}
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                {inheritedDepartmentName
                  ? `سيحصل المجلد تلقائياً على صلاحيات قسم «${inheritedDepartmentName}» ولن يراه إلا الأعضاء المفعّلون فيه.`
                  : "لا يرتبط هذا المجلد بقسم محدد، ويمكن لجميع الموظفين المصرح لهم بالأرشيف الوصول إليه."}
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={onCancel}
            className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="h-10 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin ml-2" />
                <span>{mode === "create" ? "جاري الإنشاء..." : "جاري الحفظ..."}</span>
              </>
            ) : (
              <span>{mode === "create" ? "إنشاء المجلد" : "حفظ الاسم الجديد"}</span>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
