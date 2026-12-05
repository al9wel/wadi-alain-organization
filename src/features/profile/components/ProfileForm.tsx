import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Camera,
  Loader2,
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
  phone: z
    .string()
    .min(1, "رقم الهاتف مطلوب")
    .max(20, "رقم الهاتف يجب ألا يتجاوز 20 خانة")
    .regex(/^[0-9+]+$/, "رقم الهاتف يجب أن يحتوي على أرقام فقط"),
  email: z
    .string()
    .email("صيغة البريد الإلكتروني غير صحيحة")
    .max(255, "البريد الإلكتروني يجب ألا يتجاوز 255 حرفاً")
    .optional()
    .or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialData: BackendUser;
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const ProfileForm = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
}: ProfileFormProps) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialData.image ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: initialData.name,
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
    const formData = new FormData();
    formData.append("name", values.name.trim());
    formData.append("phone", values.phone.trim());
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
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className="space-y-4 pt-2 min-w-0"
        dir="rtl"
      >
        {/* Avatar Section */}
        <div className="rounded-2xl border border-border bg-surface-alt/50 p-3.5 flex items-center justify-between gap-3 min-w-0">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <UserAvatar
              src={imagePreview}
              name={initialData.name}
              className="size-14"
              fallbackClassName="text-base"
            />
            <div className="min-w-0 flex-1 text-right space-y-0.5">
              <p className="text-xs font-extrabold text-foreground flex items-center gap-1.5">
                <Camera className="size-3.5 text-[#cd9933] shrink-0" />
                <span>الصورة الشخصية</span>
              </p>
              <p className="text-[11px] text-muted-foreground truncate">
                {imageFile
                  ? imageFile.name
                  : removeImage
                    ? "سيتم حذف الصورة عند الحفظ"
                    : imagePreview
                      ? "الصورة مرفوعة · JPG أو PNG حتى 5 MB"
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
              className="h-9 px-3.5 rounded-xl border-border bg-card font-bold text-xs gap-1.5 cursor-pointer"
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

        {/* Full Name */}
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
                    disabled={isLoading}
                    placeholder="مثال: سالم باوزير"
                    className="h-11 pl-4 pr-10 text-sm rounded-xl bg-card border-border"
                  />
                  <UserIcon className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                </div>
              </FormControl>
              <FormMessage className="text-xs text-destructive" />
            </FormItem>
          )}
        />

        {/* Email & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="space-y-1.5 text-right">
                <FormLabel className="text-xs font-bold text-foreground">
                  البريد الإلكتروني (اختياري)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <Input
                      {...field}
                      disabled={isLoading}
                      type="email"
                      placeholder="user@wadialain.org"
                      dir="ltr"
                      className="h-11 pl-4 pr-10 text-sm rounded-xl bg-card border-border text-right"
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
                      disabled={isLoading}
                      placeholder="770000000"
                      dir="ltr"
                      className="h-11 pl-4 pr-10 text-sm rounded-xl bg-card border-border text-right"
                    />
                    <Phone className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-destructive" />
              </FormItem>
            )}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="h-11 px-5 rounded-xl border-border font-bold text-sm cursor-pointer"
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm shadow-sm cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin ml-2" />
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <span>حفظ التغييرات</span>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};
