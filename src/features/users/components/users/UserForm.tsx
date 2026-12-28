import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  User as UserIcon,
  AtSign,
  Phone,
  Mail,
  Building2,
  ShieldCheck,
  Loader2,
  Camera,
  Upload,
  Trash2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ACTIONS } from "@/constants/permissions";
import { SYSTEM_ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useDepartments } from "@/features/departments/hooks/useDepartments";
import { useUpdateUserDepartmentStatus } from "../../hooks/users/useUpdateUserDepartmentStatus";
import type { BackendUser } from "@/types";
import { cn } from "@/lib/utils";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const userSchema = z.object({
  name: z
    .string()
    .min(1, "الاسم الكامل مطلوب")
    .max(255, "الاسم الكامل يجب ألا يتجاوز 255 حرفاً"),
  user_name: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (value.length >= 3 && value.length <= 100),
      "اسم المستخدم يجب أن يكون بين 3 و 100 حرف"
    )
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .min(1, "رقم الهاتف مطلوب")
    .max(20, "رقم الهاتف يجب ألا يتجاوز 20 خانة")
    .regex(/^[0-9+]+$/, "رقم الهاتف يجب أن يحتوي على أرقام فقط"),
  email: z
    .string()
    .trim()
    .min(1, "البريد الإلكتروني مطلوب")
    .email("صيغة البريد الإلكتروني غير صحيحة")
    .max(255, "البريد الإلكتروني يجب ألا يتجاوز 255 حرفاً"),
  is_active: z.boolean(),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormProps {
  initialData?: BackendUser | null;
  onSubmit: (data: FormData, inactiveNewDepartmentIds?: number[]) => void;
  onNextStep?: (data: FormData, userName: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const UserForm = ({
  initialData,
  onSubmit,
  onNextStep,
  onCancel,
  isLoading = false,
}: UserFormProps) => {
  const { user: currentUser } = useAuth();
  const canActivate = usePermission(ACTIONS.USERS_ACTIVATE);
  const canDeactivate = usePermission(ACTIONS.USERS_DEACTIVATE);
  const { mutate: updateDeptStatus } = useUpdateUserDepartmentStatus();

  const { data: departmentsData, isLoading: isLoadingDepts } = useDepartments();
  const allDepartments = departmentsData?.data ?? [];
  const activeDepartments = allDepartments.filter((d) => d.is_active);

  const initialDeptIds = (initialData?.departments ?? []).map((d) => Number(d.id));

  const [selectedDeptIds, setSelectedDeptIds] = useState<number[]>(initialDeptIds);
  const [deptStatusMap, setDeptStatusMap] = useState<Record<number, boolean>>(() => {
    const map: Record<number, boolean> = {};
    for (const dept of initialData?.departments ?? []) {
      map[Number(dept.id)] = dept.user_is_active;
    }
    return map;
  });
  const [togglingDeptId, setTogglingDeptId] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.image ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const targetIsSuperAdmin = Boolean(
    initialData?.roles?.some((role) => role.name === SYSTEM_ROLES.SUPER_ADMIN)
  );
  const isProtectedTarget = targetIsSuperAdmin && !currentUser?.isSuperAdmin;
  const isSelf = initialData ? String(initialData.id) === String(currentUser?.id) : false;

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: initialData?.name ?? "",
      user_name: initialData?.user_name ?? "",
      phone: initialData?.phone ?? "",
      email: initialData?.email ?? "",
      is_active: initialData?.is_active ?? true,
    },
  });

  const availableDepartments = activeDepartments.filter(
    (dept) => !selectedDeptIds.includes(Number(dept.id))
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("صيغة الصورة غير مدعومة. المسموح: JPG، PNG، WEBP");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("حجم الصورة يجب ألا يتجاوز 5 ميجابايت");
      return;
    }

    setImageFile(file);
    setRemoveImage(false);

    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (initialData?.image) {
      setRemoveImage(true);
    }
  };

  const handleAddDepartment = (deptIdStr?: string) => {
    const id = deptIdStr ? Number(deptIdStr) : Number(availableDepartments[0]?.id);
    if (!id || selectedDeptIds.includes(id)) return;
    setSelectedDeptIds((prev) => [...prev, id]);
    setDeptStatusMap((prev) => ({ ...prev, [id]: true }));
  };

  const handleRemoveDepartment = (id: number) => {
    setSelectedDeptIds((prev) => prev.filter((item) => item !== id));
  };

  const handleToggleDepartmentStatus = (deptId: number, nextActive: boolean) => {
    if (!initialData) return;

    const isExistingDept = initialDeptIds.includes(deptId);
    if (!isExistingDept) {
      setDeptStatusMap((prev) => ({ ...prev, [deptId]: nextActive }));
      return;
    }

    const previousActive = deptStatusMap[deptId] ?? true;
    setDeptStatusMap((prev) => ({ ...prev, [deptId]: nextActive }));
    setTogglingDeptId(deptId);
    updateDeptStatus(
      {
        user_id: Number(initialData.id),
        department_id: deptId,
        active: nextActive,
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              (nextActive
                ? "تم تفعيل عضوية المستخدم داخل القسم"
                : "تم إيقاف عضوية المستخدم داخل القسم")
          );
        },
        onError: (err: Error) => {
          setDeptStatusMap((prev) => ({ ...prev, [deptId]: previousActive }));
          toast.error(err.message || "تعذر تحديث حالة المستخدم داخل القسم");
        },
        onSettled: () => {
          setTogglingDeptId(null);
        },
      }
    );
  };

  const getDepartmentInfo = (id: number) => {
    const fromAll = allDepartments.find((d) => Number(d.id) === id);
    const fromUser = initialData?.departments?.find((d) => Number(d.id) === id);
    return {
      name: fromAll?.name ?? fromUser?.name ?? `قسم #${id}`,
      isActive: fromAll?.is_active ?? fromUser?.is_active ?? true,
      userIsActive: deptStatusMap[id] ?? fromUser?.user_is_active ?? true,
    };
  };

  const buildFormData = (values: UserFormValues): FormData | null => {
    const formData = new FormData();
    formData.append("name", values.name.trim());
    formData.append("phone", values.phone.trim());

    const trimmedUserName = values.user_name?.trim() ?? "";

    if (initialData) {
      // Preserve custom user_name so UpdateUserDTO does not overwrite it with phone
      const resolvedUserName = trimmedUserName || initialData.user_name;
      if (resolvedUserName) {
        formData.append("user_name", resolvedUserName);
      }
      formData.append("email", values.email ? values.email.trim() : "");

      const deptsChanged =
        selectedDeptIds.length !== initialDeptIds.length ||
        selectedDeptIds.some((id) => !initialDeptIds.includes(id));

      if (deptsChanged) {
        const hasInactive = selectedDeptIds.some((id) => !getDepartmentInfo(id).isActive);
        if (hasInactive) {
          toast.error("يرجى إزالة الأقسام الموقوفة قبل حفظ تعديل الأقسام");
          return null;
        }
        formData.append("department_ids", JSON.stringify(selectedDeptIds));
      }
    } else {
      if (trimmedUserName) {
        formData.append("user_name", trimmedUserName);
      }
      if (values.email) formData.append("email", values.email.trim());
      formData.append("department_ids", JSON.stringify(selectedDeptIds));
      formData.append("is_active", values.is_active ? "1" : "0");
    }

    if (imageFile) {
      formData.append("image", imageFile);
    } else if (removeImage) {
      formData.append("remove_image", "1");
    }

    return formData;
  };

  const handleFormSubmit = (values: UserFormValues) => {
    const formData = buildFormData(values);
    if (!formData) return;

    const inactiveNewDeptIds = initialData
      ? selectedDeptIds.filter(
          (id) => !initialDeptIds.includes(id) && deptStatusMap[id] === false
        )
      : undefined;

    onSubmit(formData, inactiveNewDeptIds);
  };

  const handleNextStepSubmit = (values: UserFormValues) => {
    const formData = buildFormData(values);
    if (!formData) return;
    onNextStep?.(formData, values.name.trim());
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="space-y-3.5 pt-1 min-w-0"
        dir="rtl"
      >
        {/* Personal Photo Row */}
        <div className="rounded-2xl border border-border bg-surface-alt/50 p-3 flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <UserAvatar
              src={imagePreview}
              name={form.watch("name") || initialData?.name || "م"}
              className="size-12"
              fallbackClassName="text-sm"
            />
            <div className="min-w-0 flex-1 text-right">
              <p className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                <Camera className="size-3.5 text-[#cd9933] shrink-0" />
                <span>الصورة الشخصية (اختياري)</span>
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {imageFile
                  ? imageFile.name
                  : removeImage
                    ? "سيتم إزالة الصورة عند الحفظ"
                    : "JPG أو PNG أو WEBP حتى 5 MB"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
              disabled={isLoading}
            />
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3 rounded-xl border-border bg-card font-bold text-xs gap-1.5 cursor-pointer"
            >
              <Upload className="size-3.5" />
              <span>{imagePreview ? "استبدال" : "رفع صورة"}</span>
            </Button>

            {imagePreview && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isLoading}
                onClick={handleRemoveImage}
                title="حذف الصورة"
                className="size-9 rounded-xl bg-[#faebe9] hover:bg-[#f5d5d1] dark:bg-red-950/40 text-[#8c2a22] dark:text-red-400 cursor-pointer"
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Full Name & Username */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-1 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  الاسم الكامل <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      disabled={isLoading}
                      placeholder="مثال: سالم الصويل"
                      className="h-10 pl-4 pr-10 text-sm rounded-xl bg-card border-border"
                    />
                    <UserIcon className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-destructive" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="user_name"
            render={({ field }) => (
              <FormItem className="space-y-1 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  اسم المستخدم (اختياري)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      disabled={isLoading}
                      placeholder={
                        initialData
                          ? "اسم المستخدم لتسجيل الدخول"
                          : "يُستخدم رقم الهاتف تلقائياً إن تُرك فارغاً"
                      }
                      dir="ltr"
                      className="h-10 pl-4 pr-10 text-sm rounded-xl bg-card border-border text-right"
                    />
                    <AtSign className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-destructive" />
              </FormItem>
            )}
          />
        </div>

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-1 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  البريد الإلكتروني <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      disabled={isLoading}
                      type="email"
                      placeholder="user@wadialain.org"
                      dir="ltr"
                      className="h-10 pl-4 pr-10 text-sm rounded-xl bg-card border-border text-right"
                    />
                    <Mail className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-destructive" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem className="space-y-1 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  رقم الهاتف <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      disabled={isLoading}
                      placeholder="770000000"
                      dir="ltr"
                      className="h-10 pl-4 pr-10 text-sm rounded-xl bg-card border-border text-right"
                    />
                    <Phone className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-destructive" />
              </FormItem>
            )}
          />
        </div>

        {/* Multi-Department Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-foreground">
              الأقسام (اختياري)
            </label>
            <span className="text-[11px] font-bold text-muted-foreground">
              {selectedDeptIds.length > 0 ? `${selectedDeptIds.length} محددة` : "بدون قسم"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              <Select
                value=""
                onValueChange={(val) => handleAddDepartment(val)}
                disabled={isLoading || isLoadingDepts || availableDepartments.length === 0}
              >
                <SelectTrigger className="h-10 rounded-xl bg-card border-border text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <Building2 className="size-4 text-muted-foreground shrink-0" />
                    <SelectValue
                      placeholder={
                        isLoadingDepts
                          ? "جاري جلب الأقسام..."
                          : availableDepartments.length === 0
                            ? "تمت إضافة جميع الأقسام النشطة"
                            : "اختر قسماً لإضافته..."
                      }
                    />
                  </div>
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {availableDepartments.map((dept) => (
                    <SelectItem key={dept.id} value={String(dept.id)}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {availableDepartments.length > 0 && (
              <button
                type="button"
                disabled={isLoading || isLoadingDepts}
                onClick={() => handleAddDepartment()}
                className="h-10 px-3.5 rounded-xl bg-[#f2f2f7] hover:bg-[#e7e7f2] dark:bg-[#f2be1a]/12 dark:hover:bg-[#f2be1a]/20 border-[1.5px] border-dashed border-[#020066] dark:border-[#f2be1a]/70 text-[#020066] dark:text-[#f5c62c] font-bold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <Plus className="size-3.5" />
                <span>إضافة لقسم</span>
              </button>
            )}
          </div>

          {selectedDeptIds.length > 0 && (
            <div className="space-y-1.5">
              {selectedDeptIds.map((deptId) => {
                const info = getDepartmentInfo(deptId);
                const isMembershipActive = info.isActive && info.userIsActive;
                const canToggleRow =
                  Boolean(initialData) &&
                  info.isActive &&
                  !isSelf &&
                  !isProtectedTarget &&
                  (info.userIsActive ? canDeactivate : canActivate);

                const isTogglingRow = togglingDeptId === deptId;

                return (
                  <div
                    key={deptId}
                    className={cn(
                      "rounded-xl border border-border bg-[#f8f7f2] dark:bg-muted/25 px-3 py-2 flex items-center justify-between gap-2 transition-opacity",
                      isTogglingRow && "opacity-75"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {isTogglingRow ? (
                        <Loader2 className="size-4 text-primary animate-spin shrink-0" />
                      ) : (
                        <Building2 className="size-4 text-primary shrink-0" />
                      )}
                      <span className="text-xs font-bold text-foreground truncate">
                        {info.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[10px] font-bold",
                          isTogglingRow
                            ? "bg-secondary text-primary"
                            : isMembershipActive
                              ? "bg-[#e8f5ee] dark:bg-emerald-950/40 text-[#1b7a4b] dark:text-emerald-400"
                              : "bg-[#fcebea] dark:bg-red-950/40 text-[#c23b2b] dark:text-red-400"
                        )}
                      >
                        {isTogglingRow
                          ? "جاري التحديث..."
                          : !info.isActive
                            ? "القسم موقوف"
                            : info.userIsActive
                              ? "عضوية نشطة"
                              : "موقوف بالقسم"}
                      </span>

                      {canToggleRow && (
                        <Switch
                          checked={info.userIsActive}
                          disabled={isLoading || togglingDeptId === deptId}
                          onCheckedChange={(checked) =>
                            handleToggleDepartmentStatus(deptId, checked)
                          }
                          aria-label={
                            info.userIsActive
                              ? `إيقاف عضوية المستخدم في ${info.name}`
                              : `تفعيل عضوية المستخدم في ${info.name}`
                          }
                          className="scale-90 cursor-pointer"
                        />
                      )}

                      <button
                        type="button"
                        disabled={isLoading || togglingDeptId === deptId}
                        onClick={() => handleRemoveDepartment(deptId)}
                        title="إزالة القسم"
                        className="size-8 rounded-lg bg-[#faebe9] hover:bg-[#f5d5d1] dark:bg-red-950/40 text-[#8c2a22] dark:text-red-400 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Activate switch (create only) */}
        {!initialData && (
          <FormField
            control={form.control}
            name="is_active"
            render={({ field }) => (
              <FormItem className="border border-border/80 rounded-2xl px-3.5 py-3 bg-muted/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck className="size-4" />
                  </div>
                  <div>
                    <FormLabel className="text-xs sm:text-sm font-bold text-foreground cursor-pointer">
                      تفعيل الحساب فور الإنشاء
                    </FormLabel>
                    <p className="text-[11px] text-muted-foreground">
                      سيُطلب من المستخدم إنشاء كلمة مرور جديدة عند أول دخول.
                    </p>
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isLoading}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}

        {/* Action Buttons */}
        {!initialData && onNextStep ? (
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              type="button"
              disabled={isLoading}
              onClick={form.handleSubmit(handleNextStepSubmit)}
              className="flex-1 h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow-sm cursor-pointer"
            >
              التالي: تعيين الصلاحيات
            </Button>
            <Button
              type="submit"
              variant="outline"
              disabled={isLoading}
              className="flex-1 h-11 px-5 rounded-xl border-border font-bold text-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin ml-2" />
                  <span>جاري الإنشاء...</span>
                </>
              ) : (
                <span>تعيين الصلاحيات لاحقاً</span>
              )}
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="h-10 px-5 rounded-xl border-border font-bold text-sm cursor-pointer"
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="h-10 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow-sm cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin ml-2" />
                  <span>{initialData ? "جاري الحفظ..." : "جاري الإنشاء..."}</span>
                </>
              ) : (
                <span>{initialData ? "حفظ التغييرات" : "إضافة المستخدم"}</span>
              )}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
};
