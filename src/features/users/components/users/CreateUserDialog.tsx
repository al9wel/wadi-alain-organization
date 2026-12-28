import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ACTIONS } from "@/constants/permissions";
import { useAssignCustomPermissions } from "@/features/roles/hooks/useAssignCustomPermissions";
import { useGroupedPermissions } from "@/features/roles/hooks/useGroupedPermissions";
import { useRoles } from "@/features/roles/hooks/useRoles";
import { usePermission } from "@/hooks/usePermission";
import { useCreateUser } from "../../hooks/users/useCreateUser";
import { UserForm } from "./UserForm";
import {
  UserPermissionsPanel,
  type UserPermissionAssignmentMode,
} from "./UserPermissionsPanel";
import type { CreateUserData } from "@/types";
import { cn } from "@/lib/utils";

export const CreateUserDialog = () => {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);
  const [pendingUserName, setPendingUserName] = useState("");
  const [mode, setMode] = useState<UserPermissionAssignmentMode>("template");
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(
    null
  );
  const [customRoleName, setCustomRoleName] = useState("");
  const [customPermissions, setCustomPermissions] = useState<string[]>([]);
  const [createdResult, setCreatedResult] = useState<CreateUserData | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  const canCreate = usePermission(ACTIONS.USERS_CREATE);
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);
  const canViewRolesCatalog = usePermission(ACTIONS.ROLES_VIEW);
  const showTwoSteps = canAssignRoles && canViewRolesCatalog;

  const { mutateAsync: createUserAsync, isPending: isCreating } = useCreateUser();
  const { mutateAsync: assignCustomAsync, isPending: isAssigningCustom } =
    useAssignCustomPermissions();

  const { data: rolesData, isPending: isLoadingRoles } = useRoles(
    { per_page: 100, is_template: true },
    open && showTwoSteps
  );
  const { data: permissionsData, isPending: isLoadingPermissions } =
    useGroupedPermissions(open && showTwoSteps);

  if (!canCreate) return null;

  const isBusy = isCreating || isAssigningCustom;

  const resetDialogState = () => {
    setStep(1);
    setPendingFormData(null);
    setPendingUserName("");
    setMode("template");
    setSelectedTemplateId(null);
    setCustomRoleName("");
    setCustomPermissions([]);
  };

  const handleOpenChange = (next: boolean) => {
    if (isBusy) return;
    if (!next) resetDialogState();
    setOpen(next);
  };

  const handleCreateDirectly = async (formData: FormData) => {
    try {
      const response = await createUserAsync(formData);
      toast.success(response.message || "تم إنشاء المستخدم بنجاح");
      resetDialogState();
      setOpen(false);
      setCreatedResult(response.data);
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "تعذر إنشاء المستخدم";
      toast.error(msg);
    }
  };

  const handleMoveToStep2 = (formData: FormData, userName: string) => {
    setPendingFormData(formData);
    setPendingUserName(userName);
    if (!customRoleName) {
      setCustomRoleName(`مخصص - ${userName}`);
    }
    setStep(2);
  };

  const handleFinalCreateWithPermissions = async () => {
    if (!pendingFormData) return;

    if (mode === "template") {
      if (selectedTemplateId === null) {
        toast.error("يرجى اختيار مسمى وظيفي جاهز أو العودة لإنشاء المستخدم لاحقاً");
        return;
      }

      const payload = new FormData();
      pendingFormData.forEach((value, key) => payload.append(key, value));
      payload.set("role_ids", JSON.stringify([selectedTemplateId]));

      await handleCreateDirectly(payload);
      return;
    }

    if (customRoleName.trim().length < 2) {
      toast.error("اسم الدور المخصص يجب ألا يقل عن حرفين");
      return;
    }

    if (customPermissions.length === 0) {
      toast.error("يجب اختيار صلاحية واحدة على الأقل للمستخدم");
      return;
    }

    let createdData: CreateUserData;
    try {
      const createRes = await createUserAsync(pendingFormData);
      createdData = createRes.data;
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : "تعذر إنشاء المستخدم";
      toast.error(msg);
      return;
    }

    try {
      const assignRes = await assignCustomAsync({
        user_id: Number(createdData.user.id),
        role: customRoleName.trim(),
        permissions: customPermissions,
      });
      createdData = {
        ...createdData,
        user: assignRes.data,
      };
      toast.success("تم إنشاء المستخدم وإسناد الصلاحيات المخصصة بنجاح");
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "تم إنشاء المستخدم، لكن تعذر إسناد الصلاحيات المخصصة";
      toast.warning(msg);
    }

    resetDialogState();
    setOpen(false);
    setCreatedResult(createdData);
  };

  const handleCopyPassword = () => {
    if (createdResult?.temporary_password) {
      navigator.clipboard.writeText(createdResult.temporary_password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>
          <Button
            type="button"
            className="h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <UserPlus className="size-4" />
            <span>إضافة مستخدم</span>
          </Button>
        </DialogTrigger>

        <DialogContent
          className={cn(
            "p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            step === 2 ? "sm:max-w-[820px]" : "sm:max-w-[660px]"
          )}
          dir="rtl"
        >
          <DialogHeader className="space-y-3 text-right">
            <div className="flex items-center gap-3.5">
              <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
                {step === 2 ? (
                  <ShieldCheck className="size-6" />
                ) : (
                  <UserPlus className="size-6" />
                )}
              </div>
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                  {step === 2 ? "الأدوار والصلاحيات" : "إضافة مستخدم جديد"}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  {step === 2
                    ? `حدّد المسمى الوظيفي أو الصلاحيات الخاصة بـ «${pendingUserName}»`
                    : "أدخل بيانات الحساب الأساسية لإنشاء المستخدم وإرسال كلمة المرور المؤقتة عبر البريد الإلكتروني"}
                </DialogDescription>
              </div>
            </div>

            {showTwoSteps && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold",
                    step === 1
                      ? "bg-secondary text-primary"
                      : "bg-surface-alt text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-5 rounded-full inline-flex items-center justify-center text-[11px]",
                      step === 1
                        ? "bg-primary text-primary-foreground"
                        : "bg-[var(--feedback-success-fg)] text-white"
                    )}
                  >
                    {step === 1 ? "1" : <Check className="size-3" />}
                  </span>
                  <span>بيانات المستخدم</span>
                </div>

                <div
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold",
                    step === 2
                      ? "bg-secondary text-primary"
                      : "bg-surface-alt text-muted-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "size-5 rounded-full inline-flex items-center justify-center text-[11px]",
                      step === 2
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted-foreground/30 text-muted-foreground"
                    )}
                  >
                    2
                  </span>
                  <span>تعيين الصلاحيات</span>
                </div>
              </div>
            )}
          </DialogHeader>

          {/* Keep Step 1 mounted so form values persist seamlessly when navigating back */}
          <div className={step === 1 ? "block" : "hidden"}>
            <UserForm
              key={open ? "create-open" : "create-closed"}
              onSubmit={handleCreateDirectly}
              onNextStep={showTwoSteps ? handleMoveToStep2 : undefined}
              onCancel={() => handleOpenChange(false)}
              isLoading={isBusy}
            />
          </div>

          {step === 2 && showTwoSteps && (
            <div className="space-y-5 min-w-0 pt-1">
              <UserPermissionsPanel
                mode={mode}
                onModeChange={setMode}
                templates={rolesData?.data ?? []}
                permissionGroups={permissionsData?.data ?? []}
                selectedTemplateId={selectedTemplateId}
                onSelectTemplateId={setSelectedTemplateId}
                customRoleName={customRoleName}
                onCustomRoleNameChange={setCustomRoleName}
                customPermissions={customPermissions}
                onCustomPermissionsChange={setCustomPermissions}
                canViewRolesCatalog={canViewRolesCatalog}
                isLoadingCatalog={isLoadingRoles || isLoadingPermissions}
                disabled={isBusy}
              />

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={handleFinalCreateWithPermissions}
                  className="flex-1 h-12 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 cursor-pointer"
                >
                  {isBusy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <UserPlus className="size-4" />
                  )}
                  <span>إنشاء المستخدم</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => setStep(1)}
                  className="sm:w-[160px] h-12 rounded-2xl border-border font-bold text-sm cursor-pointer"
                >
                  السابق
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Temporary Password Dialog */}
      <Dialog
        open={Boolean(createdResult)}
        onOpenChange={(next) => {
          if (!next) {
            setCreatedResult(null);
            setCopied(false);
          }
        }}
      >
        <DialogContent className="max-w-[480px] p-6 sm:p-8 rounded-3xl" dir="rtl">
          <DialogHeader className="text-center sm:text-center space-y-3">
            <div className="size-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 className="size-8 stroke-[2.2]" />
            </div>
            <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
              تم إنشاء المستخدم بنجاح
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
              تم إنشاء حساب للمستخدم{" "}
              <span className="font-bold text-foreground">
                {createdResult?.user.name}
              </span>
              {createdResult?.temporary_password
                ? " وتوليد كلمة مرور مؤقتة خاصة به."
                : " وإرسال بيانات الدخول وكلمة المرور المؤقتة إلى بريده الإلكتروني."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="bg-muted/30 border border-border/80 rounded-2xl p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">اسم المستخدم:</span>
                <span className="font-bold text-foreground font-mono" dir="ltr">
                  {createdResult?.user.user_name || createdResult?.user.phone}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">رقم الهاتف:</span>
                <span className="font-bold text-foreground font-mono" dir="ltr">
                  {createdResult?.user.phone}
                </span>
              </div>
              {createdResult?.user.roles && createdResult.user.roles.length > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">المسمى الوظيفي:</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-primary">
                    <ShieldCheck className="size-3" />
                    {createdResult.user.roles[0].label ||
                      createdResult.user.roles[0].name}
                  </span>
                </div>
              )}
              {createdResult?.user.departments &&
                createdResult.user.departments.length > 0 && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-muted-foreground shrink-0">
                      الأقسام:
                    </span>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {createdResult.user.departments.map((dept) => (
                        <span
                          key={dept.id}
                          className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-primary"
                        >
                          {dept.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {createdResult?.temporary_password ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-foreground">
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="size-3.5 text-primary" />
                    كلمة المرور المؤقتة
                  </span>
                  <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                    صالحة للدخول الأول فقط
                  </span>
                </div>

                <div className="flex items-center gap-2 p-3 bg-secondary/50 border border-secondary rounded-2xl">
                  <code
                    className="flex-1 font-mono text-base font-bold text-primary tracking-wider px-2 select-all overflow-x-auto text-left"
                    dir="ltr"
                  >
                    {createdResult.temporary_password}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopyPassword}
                    className="h-9 px-3 rounded-xl border-border bg-card hover:bg-muted font-bold text-xs shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5 text-emerald-600 ml-1" />
                        تم النسخ
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 ml-1" />
                        نسخ
                      </>
                    )}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-primary/20 bg-primary/[0.04] p-4 space-y-2 text-right">
                <div className="flex items-center gap-2 text-xs font-extrabold text-primary">
                  <Mail className="size-4 shrink-0" />
                  <span>تم إرسال بيانات الدخول عبر البريد الإلكتروني</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  تم إرسال كلمة المرور المؤقتة إلى{" "}
                  <span className="font-bold text-foreground" dir="ltr">
                    {createdResult?.user.email || "بريد المستخدم"}
                  </span>
                  . يرجى مراجعة البريد الإلكتروني لتسجيل الدخول وتفعيل الحساب.
                </p>
              </div>
            )}

            <Button
              type="button"
              onClick={() => setCreatedResult(null)}
              className="w-full h-11 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm cursor-pointer"
            >
              إغلاق
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
