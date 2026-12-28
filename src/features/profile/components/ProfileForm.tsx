import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AtSign,
  Camera,
  Mail,
  Phone,
  Trash2,
  Upload,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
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
import { UserAvatar } from "@/components/common/UserAvatar";
import type { BackendUser } from "@/types";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const profileSchema = z.object({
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
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  formId?: string;
  initialData: BackendUser;
  onSubmit: (data: FormData) => void;
  isLoading?: boolean;
  readOnly?: boolean;
}

export const ProfileForm = ({
  formId = "profile-edit-form",
  initialData,
  onSubmit,
  isLoading = false,
  readOnly = false,
}: ProfileFormProps) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(
    initialData.image ?? null
  );
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDisabled = isLoading || readOnly;

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData.name,
      user_name: initialData.user_name ?? "",
      phone: initialData.phone ?? "",
      email: initialData.email ?? "",
    },
  });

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
    if (initialData.image) {
      setRemoveImage(true);
    }
  };

  const handleFormSubmit = (values: ProfileFormValues) => {
    if (readOnly) return;

    const formData = new FormData();
    formData.append("name", values.name.trim());
    formData.append("phone", values.phone.trim());

    // Always preserve user_name so UpdateUserDTO never overwrites custom usernames with phone
    const resolvedUserName = values.user_name?.trim() || initialData.user_name;
    if (resolvedUserName) {
      formData.append("user_name", resolvedUserName);
    }

    formData.append("email", values.email ? values.email.trim() : "");

    if (imageFile) {
      formData.append("image", imageFile);
    } else if (removeImage) {
      formData.append("remove_image", "1");
    }

    onSubmit(formData);
  };

  return (
    <Form {...form}>
      <form
        id={formId}
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="space-y-6 min-w-0"
        dir="rtl"
      >
        {/* Card 1: Personal Photo matching Figma (243:12826) */}
        <div className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-w-0">
            <div className="flex items-center gap-4 min-w-0">
              <UserAvatar
                src={imagePreview}
                name={form.watch("name") || initialData.name}
                className="size-16 border-2 border-card ring-2 ring-primary/15"
                fallbackClassName="text-lg font-extrabold"
              />
              <div className="min-w-0 text-right space-y-1">
                <p className="text-sm sm:text-base font-extrabold text-foreground flex items-center gap-2">
                  <Camera className="size-4 text-[#cd9933] shrink-0" />
                  <span>الصورة الشخصية</span>
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {imageFile
                    ? imageFile.name
                    : removeImage
                      ? "سيتم حذف الصورة عند الحفظ"
                      : imagePreview
                        ? "الصورة مرفوعة · JPG أو PNG أو WEBP حتى 5 MB"
                        : "JPG أو PNG أو WEBP حتى 5 MB"}
                </p>
              </div>
            </div>

            {!readOnly && (
              <div className="flex items-center gap-2.5 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={isDisabled}
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={isDisabled}
                  onClick={() => fileInputRef.current?.click()}
                  className="h-10 px-4 rounded-xl border-border bg-card font-bold text-xs gap-2 cursor-pointer"
                >
                  <Upload className="size-4" />
                  <span>{imagePreview ? "استبدال" : "رفع صورة"}</span>
                </Button>

                {imagePreview && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={isDisabled}
                    onClick={handleRemoveImage}
                    title="حذف الصورة"
                    className="size-10 rounded-xl bg-[#faebe9] hover:bg-[#f5d5d1] dark:bg-red-950/40 text-[#8c2a22] dark:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Card 2: Personal Information matching Figma (243:12840) */}
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-border/70">
            <div className="size-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
              <UserIcon className="size-5" />
            </div>
            <div className="text-right">
              <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                المعلومات الشخصية
              </h3>
              <p className="text-xs text-muted-foreground">
                {readOnly
                  ? "بياناتك الشخصية للعرض فقط (يتطلب التعديل صلاحية تعديل المستخدمين)"
                  : "البيانات الأساسية ومعلومات التواصل المرتبطة بحسابك"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    الاسم الكامل <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        disabled={isDisabled}
                        placeholder="مثال: سالم باوزير"
                        className="h-11 pl-4 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border"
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
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    اسم المستخدم
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        disabled={isDisabled}
                        placeholder="اسم المستخدم لتسجيل الدخول"
                        dir="ltr"
                        className="h-11 pl-4 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border text-right"
                      />
                      <AtSign className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    البريد الإلكتروني <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        disabled={isDisabled}
                        type="email"
                        placeholder="user@wadialain.org"
                        dir="ltr"
                        className="h-11 pl-4 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border text-right"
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
                <FormItem className="space-y-1.5 text-right">
                  <FormLabel className="text-xs font-bold text-foreground">
                    رقم الهاتف <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        disabled={isDisabled}
                        placeholder="770000000"
                        dir="ltr"
                        className="h-11 pl-4 pr-10 text-sm rounded-xl bg-surface-alt/40 border-border text-right"
                      />
                      <Phone className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-destructive" />
                </FormItem>
              )}
            />
          </div>
        </div>
      </form>
    </Form>
  );
};
