import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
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

const MAX_FILE_NAME_LENGTH = 240;

const fileNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "اسم الملف مطلوب")
    .max(
      MAX_FILE_NAME_LENGTH,
      `اسم الملف يجب ألا يتجاوز ${MAX_FILE_NAME_LENGTH} حرفاً`
    )
    .refine(
      (value) => !/[\\/]|(\.\.)/.test(value),
      "اسم الملف لا يمكن أن يحتوي على الرموز / أو \\ أو .."
    ),
});

type FileNameFormValues = z.infer<typeof fileNameSchema>;

interface FileNameFormProps {
  initialOriginalName: string;
  extension?: string | null;
  onSubmit: (originalName: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

function splitFileStem(originalName: string, extension?: string | null): string {
  const cleanExt = (extension ?? "").trim().toLowerCase();
  if (!cleanExt) return originalName;
  const suffix = `.${cleanExt}`;
  if (originalName.toLowerCase().endsWith(suffix)) {
    return originalName.slice(0, -suffix.length);
  }
  return originalName;
}

export function FileNameForm({
  initialOriginalName,
  extension,
  onSubmit,
  onCancel,
  isLoading = false,
}: FileNameFormProps) {
  const cleanExt = (extension ?? "").trim().toLowerCase();
  const initialStem = splitFileStem(initialOriginalName, cleanExt);

  const form = useForm<FileNameFormValues>({
    resolver: zodResolver(fileNameSchema),
    defaultValues: {
      name: initialStem,
    },
  });

  const nameValue = form.watch("name") ?? "";

  const handleFormSubmit = (values: FileNameFormValues) => {
    const trimmed = values.name.trim().replace(/\.+$/, "");
    const finalName = cleanExt ? `${trimmed}.${cleanExt}` : trimmed;
    onSubmit(finalName);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="space-y-4 pt-1 min-w-0"
        dir="rtl"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="space-y-1.5 text-right">
              <FormLabel className="text-xs font-bold text-foreground">
                اسم الملف <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <div className="relative flex items-center">
                  <Input
                    {...field}
                    autoFocus
                    disabled={isLoading}
                    maxLength={MAX_FILE_NAME_LENGTH}
                    placeholder="أدخل الاسم الجديد للملف"
                    className={
                      cleanExt
                        ? "h-11 pr-4 pl-20 rounded-xl bg-card border-border text-sm"
                        : "h-11 px-4 rounded-xl bg-card border-border text-sm"
                    }
                  />
                  {cleanExt && (
                    <span
                      dir="ltr"
                      className="absolute left-2.5 px-2.5 py-1 rounded-lg bg-surface-alt border border-border text-xs font-extrabold text-muted-foreground select-none"
                    >
                      .{cleanExt}
                    </span>
                  )}
                </div>
              </FormControl>
              <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <span>يتم الحفاظ على امتداد الملف الأصلي تلقائياً</span>
                <span className="font-mono shrink-0" dir="ltr">
                  {nameValue.length} / {MAX_FILE_NAME_LENGTH}
                </span>
              </div>
              <FormMessage className="text-xs text-destructive" />
            </FormItem>
          )}
        />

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
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <span>حفظ الاسم الجديد</span>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
