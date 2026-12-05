import { Briefcase, Loader2, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PermissionsMatrixSelector } from "@/features/roles/components/PermissionsMatrixSelector";
import { SYSTEM_ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import type { PermissionGroup, RoleTemplate } from "@/types";
import { cn } from "@/lib/utils";

export type UserPermissionAssignmentMode = "template" | "custom";

interface UserPermissionsPanelProps {
  mode: UserPermissionAssignmentMode;
  onModeChange: (mode: UserPermissionAssignmentMode) => void;
  templates: RoleTemplate[];
  permissionGroups: PermissionGroup[];
  selectedTemplateId: number | null;
  onSelectTemplateId: (templateId: number | null) => void;
  customRoleName: string;
  onCustomRoleNameChange: (name: string) => void;
  customPermissions: string[];
  onCustomPermissionsChange: (permissions: string[]) => void;
  canViewRolesCatalog: boolean;
  isLoadingCatalog?: boolean;
  disabled?: boolean;
}

export const UserPermissionsPanel = ({
  mode,
  onModeChange,
  templates,
  permissionGroups,
  selectedTemplateId,
  onSelectTemplateId,
  customRoleName,
  onCustomRoleNameChange,
  customPermissions,
  onCustomPermissionsChange,
  canViewRolesCatalog,
  isLoadingCatalog = false,
  disabled = false,
}: UserPermissionsPanelProps) => {
  const { user: currentUser } = useAuth();

  if (!canViewRolesCatalog) {
    return (
      <div className="rounded-2xl border border-border bg-surface-alt p-5 text-xs font-bold text-muted-foreground text-center">
        تحتاج إلى صلاحية عرض الأدوار والصلاحيات (roles.view) لاستعراض القوالب وتخصيص الصلاحيات.
      </div>
    );
  }

  if (isLoadingCatalog) {
    return (
      <div className="flex flex-col items-center justify-center py-10 gap-3">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-xs text-muted-foreground font-bold">
          جاري تحميل المسميات والصلاحيات المتاحة...
        </p>
      </div>
    );
  }

  const visibleTemplates = templates.filter(
    (role) => role.name !== SYSTEM_ROLES.SUPER_ADMIN || currentUser?.isSuperAdmin
  );

  return (
    <div className="space-y-4 min-w-0" dir="rtl">
      {/* Mode Switcher Tabs matching Figma (313:13890 / 304:15004) */}
      <div className="bg-surface-alt p-1 rounded-xl grid grid-cols-2 gap-1 border border-border/70">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onModeChange("custom")}
          className={cn(
            "py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer",
            mode === "custom"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          إنشاء صلاحيات جديدة
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={() => onModeChange("template")}
          className={cn(
            "py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer",
            mode === "template"
              ? "bg-card text-primary shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          صلاحيات جاهزة (قالب)
        </button>
      </div>

      {mode === "template" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold text-foreground">
              اختر مسمى وظيفياً جاهزاً (قالب واحد للمستخدم)
            </Label>
            {selectedTemplateId && (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onSelectTemplateId(null)}
                className="text-[11px] font-bold text-destructive hover:underline cursor-pointer"
              >
                إلغاء الاختيار
              </button>
            )}
          </div>

          {visibleTemplates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground font-bold">
              لا توجد قوالب صلاحيات منشأة بعد. يمكنك إنشاء صلاحيات جديدة من التبويب المجاور.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {visibleTemplates.map((template) => {
                const isSelected = selectedTemplateId === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onSelectTemplateId(isSelected ? null : template.id)
                    }
                    className={cn(
                      "inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-xs sm:text-sm font-bold transition-colors cursor-pointer",
                      isSelected
                        ? "bg-primary border-primary text-primary-foreground shadow-xs"
                        : "bg-surface border-border text-foreground hover:bg-secondary/60",
                      disabled && "opacity-60 cursor-not-allowed"
                    )}
                  >
                    <ShieldCheck
                      className={cn(
                        "size-4 shrink-0",
                        isSelected
                          ? "text-primary-foreground"
                          : "text-[#ad822b]"
                      )}
                    />
                    <span>{template.label || template.name}</span>
                    {typeof template.permissions_count === "number" && (
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-bold",
                          isSelected
                            ? "bg-white/20 text-white"
                            : "bg-surface-alt text-muted-foreground"
                        )}
                      >
                        {template.permissions_count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 min-w-0">
          <div className="space-y-1.5 text-right">
            <Label className="text-xs font-bold text-foreground">
              اسم الدور المخصص <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <Briefcase className="size-4 text-muted-foreground absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                value={customRoleName}
                disabled={disabled}
                onChange={(e) => onCustomRoleNameChange(e.target.value)}
                placeholder="مثال: منسق أرشيف أو مشرف مالي"
                className="h-11 pr-10 rounded-xl border-border bg-surface text-sm"
              />
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold text-foreground">
                تحديد الصلاحيات <span className="text-destructive">*</span>
              </Label>
              <span className="text-[11px] font-bold text-primary">
                المحددة: {customPermissions.length}
              </span>
            </div>
            <PermissionsMatrixSelector
              groups={permissionGroups}
              selectedPermissions={customPermissions}
              onChange={onCustomPermissionsChange}
              disabled={disabled}
            />
          </div>
        </div>
      )}
    </div>
  );
};
