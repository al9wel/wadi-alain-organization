import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Briefcase, Code2, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PermissionsMatrixSelector } from "./PermissionsMatrixSelector";
import type {
  CreateRoleTemplateRequest,
  PermissionGroup,
  RoleTemplate,
} from "@/types";

const roleSchema = z.object({
  label: z
    .string()
    .min(2, "المسمى الوظيفي يجب ألا يقل عن حرفين")
    .max(150, "المسمى الوظيفي يجب ألا يتجاوز 150 حرفاً"),
  name: z
    .string()
    .min(2, "الاسم التعريفي يجب ألا يقل عن حرفين")
    .max(100, "الاسم التعريفي يجب ألا يتجاوز 100 حرف"),
  description: z
    .string()
    .max(500, "الوصف يجب ألا يتجاوز 500 حرف")
    .optional()
    .or(z.literal("")),
  permissions: z
    .array(z.string())
    .min(1, "يجب اختيار صلاحية واحدة على الأقل للمسمى الوظيفي"),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormProps {
  initialData?: RoleTemplate | null;
  permissionGroups: PermissionGroup[];
  onSubmit: (data: CreateRoleTemplateRequest) => void;
  onCancel: () => void;
  isLoading?: boolean;
  submitLabel: string;
}

export const RoleForm = ({
  initialData,
  permissionGroups,
  onSubmit,
  onCancel,
  isLoading = false,
  submitLabel,
}: RoleFormProps) => {
  const isEditMode = Boolean(initialData);
  const [isNameEdited, setIsNameEdited] = useState(isEditMode);

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      label: initialData?.label ?? initialData?.name ?? "",
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
      permissions:
        initialData?.permissions?.map((permission) => permission.name) ?? [],
    },
  });

  const handleSubmit = (values: RoleFormValues) => {
    onSubmit({
      name: values.name.trim(),
      label: values.label.trim(),
      description: values.description?.trim() ? values.description.trim() : null,
      permissions: values.permissions,
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-5 pt-2 min-w-0"
        dir="rtl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
          <FormField
            control={form.control}
            name="label"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right min-w-0">
                <FormLabel className="text-xs font-bold text-foreground">
                  المسمى الوظيفي <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Briefcase className="size-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      placeholder="مثال: مسؤول أرشيف أو HR"
                      disabled={isLoading}
                      className="h-11 pr-10 rounded-xl border-border bg-surface text-sm"
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        if (!isNameEdited && !isEditMode) {
                          form.setValue("name", e.target.value, {
                            shouldValidate: form.formState.isSubmitted,
                          });
                        }
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right min-w-0">
                <FormLabel className="text-xs font-bold text-foreground">
                  الاسم التعريفي (Name) <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Code2 className="size-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      placeholder="مثال: archive_officer"
                      disabled={isLoading}
                      className="h-11 pr-10 rounded-xl border-border bg-surface text-sm"
                      {...field}
                      onChange={(e) => {
                        setIsNameEdited(true);
                        field.onChange(e);
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="space-y-1.5 text-right min-w-0">
              <FormLabel className="text-xs font-bold text-foreground">
                الوصف (اختياري)
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="وصف مختصر لاختصاصات هذا المسمى الوظيفي..."
                  rows={2}
                  disabled={isLoading}
                  className="rounded-xl border-border bg-surface text-sm resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage className="text-[11px]" />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="permissions"
          render={({ field }) => (
            <FormItem className="space-y-2.5 text-right min-w-0">
              <div className="flex items-center justify-between gap-2">
                <FormLabel className="text-xs font-bold text-foreground">
                  الصلاحيات <span className="text-destructive">*</span>
                </FormLabel>
                <span className="text-[11px] font-bold text-primary">
                  المحددة: {field.value.length}
                </span>
              </div>
              <PermissionsMatrixSelector
                groups={permissionGroups}
                selectedPermissions={field.value}
                onChange={field.onChange}
                disabled={isLoading}
              />
              <FormMessage className="text-[11px]" />
            </FormItem>
          )}
        />

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            type="submit"
            disabled={isLoading}
            className="flex-1 h-12 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ShieldCheck className="size-4" />
            )}
            <span>{submitLabel}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={onCancel}
            className="sm:w-[160px] h-12 rounded-2xl border-border font-bold text-sm cursor-pointer"
          >
            إلغاء
          </Button>
        </div>
      </form>
    </Form>
  );
};
