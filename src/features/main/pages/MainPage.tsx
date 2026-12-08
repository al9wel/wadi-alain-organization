import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Building,
  CloudUpload,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  History,
  Image as ImageIcon,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { ACTIONS, PERMISSION_LABELS, type Action } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ApiResponse } from "@/types";

// === START TEMPORARY S3 TEST TYPES & HELPERS (REMOVE LATER) ===
interface S3TestFileItem {
  path: string;
  name: string;
  size_bytes: number;
  size_human: string;
  last_modified: string | null;
  url: string | null;
  temporary_url: string | null;
}

interface S3TestFilesResponse {
  disk: string;
  bucket: string | null;
  region: string | null;
  folder: string;
  count: number;
  files: S3TestFileItem[];
}

function getS3FileKind(fileName: string): "image" | "pdf" | "office" | "other" {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"].includes(ext)) return "image";
  if (ext === "pdf") return "pdf";
  if (["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(ext)) return "office";
  return "other";
}
// === END TEMPORARY S3 TEST TYPES & HELPERS ===

export function MainPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // === START TEMPORARY S3 TEST STATE & HOOKS (REMOVE LATER) ===
  const s3FileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewFile, setPreviewFile] = useState<S3TestFileItem | null>(null);

  const {
    data: s3FilesResponse,
    isPending: isLoadingS3Files,
    isFetching: isRefetchingS3Files,
    refetch: refetchS3Files,
  } = useQuery({
    queryKey: ["s3-test-files"],
    queryFn: async () => {
      const res = await apiClient.get<ApiResponse<S3TestFilesResponse>>("/s3-test/files");
      return res.data;
    },
  });

  const { mutate: uploadS3File, isPending: isUploadingS3 } = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiClient.post<ApiResponse<S3TestFileItem>>(
        "/s3-test/upload",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      return res.data;
    },
    onSuccess: (res) => {
      toast.success(res.message || "تم رفع الملف إلى S3 بنجاح");
      queryClient.invalidateQueries({ queryKey: ["s3-test-files"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "فشل رفع الملف إلى S3");
    },
  });

  const handleS3FileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    uploadS3File(file);
  };

  const s3Files = s3FilesResponse?.data?.files ?? [];
  const previewFileUrl = previewFile?.temporary_url || previewFile?.url || "";
  const previewFileKind = previewFile ? getS3FileKind(previewFile.name) : "other";
  // === END TEMPORARY S3 TEST STATE & HOOKS ===

  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);
  const canViewRoles = usePermission(ACTIONS.ROLES_VIEW);
  const canViewUsers = usePermission(ACTIONS.USERS_VIEW);
  const canViewAttachments = usePermission(ACTIONS.USER_ATTACHMENTS_VIEW);
  const canViewActivityLogs = usePermission(ACTIONS.ACTIVITY_LOGS_VIEW);

  const quickModules = [
    {
      title: "إدارة الأقسام",
      description: "عرض وتنظيم الأقسام الإدارية والموظفين",
      path: ROUTES.DASHBOARD.DEPARTMENTS,
      icon: Building,
      visible: canViewDepartments,
    },
    {
      title: "الأدوار والصلاحيات",
      description: "إنشاء قوالب الصلاحيات وتوزيعها على المستخدمين",
      path: ROUTES.DASHBOARD.ROLES,
      icon: ShieldCheck,
      visible: canViewRoles,
    },
    {
      title: "إدارة المستخدمين",
      description: "حسابات الموظفين، الأقسام، والملحقات",
      path: ROUTES.DASHBOARD.USERS,
      icon: Users,
      visible: canViewUsers || canViewAttachments,
    },
    {
      title: "سجل النشاط",
      description: "متابعة العمليات والتغييرات في المنظومة",
      path: ROUTES.DASHBOARD.ACTIVITY_LOGS,
      icon: History,
      visible: canViewActivityLogs,
    },
  ].filter((item) => item.visible);

  const userPermissions = Array.isArray(user?.permissions) ? user.permissions : [];
  const hasNoAssignedPermissions = !user?.isSuperAdmin && userPermissions.length === 0;

  return (
    <div className="space-y-6 sm:space-y-8" dir="rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
            لوحة التحكم الرئيسية
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            مرحباً بك، <span className="font-bold text-foreground">{user?.name}</span> —{" "}
            {user?.roleLabel || "بدون دور وظيفي"}
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-secondary text-primary font-bold text-xs self-start sm:self-auto border border-border">
          <Activity className="size-4" />
          <span>حالة المنظومة: متصل ونشط</span>
        </div>
      </div>

      {/* Empty Permissions State Notice (for users with no roles/permissions yet) */}
      {hasNoAssignedPermissions && (
        <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/20 rounded-2xl shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-start gap-3 text-right">
            <div className="size-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Info className="size-5" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-foreground">
                لم يتم تعيين صلاحيات لوحدات النظام لحسابك بعد
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                حسابك نشط ويمكنك عرض الصفحة الرئيسية وإدارة ملفك الشخصي وإعدادات المظهر. للوصول إلى الأقسام أو المستخدمين أو السجلات، تواصل مع مدير النظام لإسناد المسمى الوظيفي المناسب.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* === START TEMPORARY S3 TEST CARD (REMOVE LATER) === */}
      <Card className="border-dashed border-2 border-primary/30 rounded-2xl shadow-xs">
        <CardHeader className="p-5 pb-4 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-right">
            <CardTitle className="text-base font-extrabold flex items-center gap-2">
              <CloudUpload className="size-5 text-primary" />
              <span>تجربة رفع وعرض الملفات على AWS S3 (مؤقت)</span>
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground mt-0.5">
              Bucket: {s3FilesResponse?.data?.bucket || "—"} · المجلد:{" "}
              {s3FilesResponse?.data?.folder || "s3-test"} · العدد: {s3Files.length}
            </CardDescription>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={s3FileInputRef}
              type="file"
              onChange={handleS3FileChange}
              className="hidden"
              disabled={isUploadingS3}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefetchingS3Files}
              onClick={() => refetchS3Files()}
              className="h-9 px-3 rounded-xl border-border font-bold text-xs gap-1.5 cursor-pointer"
            >
              <RefreshCw
                className={`size-3.5 ${isRefetchingS3Files ? "animate-spin" : ""}`}
              />
              <span>تحديث</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isUploadingS3}
              onClick={() => s3FileInputRef.current?.click()}
              className="h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs gap-1.5 cursor-pointer"
            >
              {isUploadingS3 ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>جاري الرفع...</span>
                </>
              ) : (
                <>
                  <CloudUpload className="size-3.5" />
                  <span>رفع ملف للتجربة</span>
                </>
              )}
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          {isLoadingS3Files ? (
            <div className="flex items-center justify-center gap-2 py-8 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>جاري جلب الملفات من S3...</span>
            </div>
          ) : s3Files.length === 0 ? (
            <p className="text-center py-8 text-xs text-muted-foreground">
              لا توجد ملفات مرفوعة في مجلد التجربة بعد. اضغط «رفع ملف للتجربة» للبدء.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {s3Files.map((file) => {
                const fileUrl = file.temporary_url || file.url || "";
                const kind = getS3FileKind(file.name);
                return (
                  <div
                    key={file.path}
                    className="rounded-xl border border-border bg-surface-alt/40 p-3 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {kind === "image" && fileUrl ? (
                        <img
                          src={fileUrl}
                          alt={file.name}
                          className="size-12 rounded-lg object-cover border border-border shrink-0 bg-card"
                        />
                      ) : (
                        <div className="size-12 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                          {kind === "office" ? (
                            <FileSpreadsheet className="size-5" />
                          ) : kind === "image" ? (
                            <ImageIcon className="size-5" />
                          ) : (
                            <FileText className="size-5" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0 flex-1 text-right">
                        <p
                          className="text-xs font-extrabold text-foreground truncate"
                          title={file.name}
                          dir="ltr"
                        >
                          {file.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {file.size_human}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!fileUrl}
                        onClick={() => setPreviewFile(file)}
                        className="flex-1 h-8 rounded-lg text-xs font-bold gap-1 cursor-pointer"
                      >
                        <Eye className="size-3.5" />
                        <span>معاينة</span>
                      </Button>

                      {fileUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-8 px-2.5 rounded-lg text-xs font-bold gap-1"
                        >
                          <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="size-3.5" />
                          </a>
                        </Button>
                      )}

                      {fileUrl && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-8 px-2.5 rounded-lg text-xs font-bold gap-1"
                        >
                          <a href={fileUrl} download={file.name}>
                            <Download className="size-3.5" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* S3 File Preview Modal */}
      <Dialog
        open={Boolean(previewFile)}
        onOpenChange={(open) => !open && setPreviewFile(null)}
      >
        <DialogContent className="sm:max-w-[820px] p-5 rounded-3xl" dir="rtl">
          <DialogHeader className="text-right">
            <DialogTitle className="text-base font-extrabold truncate" dir="ltr">
              {previewFile?.name}
            </DialogTitle>
          </DialogHeader>

          {previewFile && previewFileUrl && (
            <div className="space-y-3">
              {previewFileKind === "image" && (
                <div className="flex items-center justify-center bg-surface-alt/50 rounded-2xl p-3 max-h-[65vh] overflow-hidden">
                  <img
                    src={previewFileUrl}
                    alt={previewFile.name}
                    className="max-h-[60vh] max-w-full rounded-xl object-contain"
                  />
                </div>
              )}

              {previewFileKind === "pdf" && (
                <iframe
                  src={previewFileUrl}
                  title={previewFile.name}
                  className="w-full h-[65vh] rounded-2xl border border-border bg-white"
                />
              )}

              {previewFileKind === "office" && (
                <div className="space-y-2">
                  <iframe
                    src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(previewFileUrl)}`}
                    title={previewFile.name}
                    className="w-full h-[65vh] rounded-2xl border border-border bg-white"
                  />
                  <p className="text-[11px] text-muted-foreground text-center">
                    يتم العرض عبر Microsoft Office Viewer باستخدام الرابط المؤقت؛ يمكنك
                    أيضاً تحميل الملف مباشرة أدناه.
                  </p>
                </div>
              )}

              {previewFileKind === "other" && (
                <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-3">
                  <FileText className="size-10 mx-auto text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    لا يدعم المتصفح معاينة هذا النوع مباشرة؛ يمكنك تحميله أو فتحه في
                    تبويب جديد.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2">
                <Button asChild variant="outline" size="sm" className="rounded-xl gap-1.5">
                  <a href={previewFileUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="size-3.5" />
                    <span>فتح في تبويب جديد</span>
                  </a>
                </Button>
                <Button asChild size="sm" className="rounded-xl gap-1.5">
                  <a href={previewFileUrl} download={previewFile.name}>
                    <Download className="size-3.5" />
                    <span>تحميل الملف</span>
                  </a>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* === END TEMPORARY S3 TEST CARD === */}

      {/* Permitted Quick Access Modules */}
      {quickModules.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.path} to={mod.path} className="group block">
                <Card className="border-border rounded-2xl shadow-xs h-full transition-colors group-hover:border-primary/40">
                  <CardContent className="p-5 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-right min-w-0">
                      <p className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors">
                        {mod.title}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {mod.description}
                      </p>
                    </div>
                    <div className="size-11 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                      <Icon className="size-5" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {/* Real Session Role & Permissions Overview */}
      <Card className="border-border rounded-2xl shadow-xs">
        <CardHeader className="p-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <CardTitle className="text-base font-bold">
                ملخص الدور الوظيفي والصلاحيات الحالية
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground mt-0.5">
                المستخدم الحالي: <span className="font-bold text-foreground">{user?.name}</span> (
                {user?.roleLabel || "بدون دور وظيفي"}) — الأقسام:{" "}
                <span className="font-bold text-foreground">{user?.department || "بدون قسم"}</span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6">
          {user?.isSuperAdmin ? (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 text-xs font-bold text-primary">
              مدير النظام الأعلى (Super Admin) — جميع صلاحيات المنظومة مفعّلة بالكامل.
            </div>
          ) : userPermissions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {userPermissions.map((perm) => (
                <span
                  key={perm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-secondary/40 text-xs font-bold text-foreground"
                >
                  <ShieldCheck className="size-3.5 text-primary shrink-0" />
                  <span>{PERMISSION_LABELS[perm as Action] ?? perm}</span>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground font-medium">
              لا توجد صلاحيات مفعلة في هذه الجلسة حتى الآن.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
