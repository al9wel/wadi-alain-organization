import { useState } from "react";
import {
  Building,
  DatabaseBackup,
  FolderArchive,
  History,
  Paperclip,
  Settings,
  Share2,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import type { PermissionGroup } from "@/types";
import { cn } from "@/lib/utils";

const GROUP_ICONS: Record<string, LucideIcon> = {
  users: Users,
  user_attachments: Paperclip,
  departments: Building,
  activity_logs: History,
  roles: ShieldCheck,
  settings: Settings,
  archive: FolderArchive,
  recycle_bin: Trash2,
  shared_links: Share2,
  backups: DatabaseBackup,
};

interface PermissionsMatrixSelectorProps {
  groups: PermissionGroup[];
  selectedPermissions: string[];
  onChange: (permissions: string[]) => void;
  disabled?: boolean;
}

export const PermissionsMatrixSelector = ({
  groups,
  selectedPermissions,
  onChange,
  disabled = false,
}: PermissionsMatrixSelectorProps) => {
  const [selectedGroupKey, setSelectedGroupKey] = useState<string>("");

  const activeGroup =
    groups.find((group) => group.group === selectedGroupKey) ?? groups[0];

  const handleTogglePermission = (permissionName: string, checked: boolean) => {
    if (disabled) return;
    if (checked) {
      if (!selectedPermissions.includes(permissionName)) {
        onChange([...selectedPermissions, permissionName]);
      }
      return;
    }

    onChange(selectedPermissions.filter((name) => name !== permissionName));
  };

  const handleToggleGroupAll = () => {
    if (!activeGroup || disabled) return;

    const groupNames = activeGroup.permissions.map((perm) => perm.name);
    const allSelected = groupNames.every((name) =>
      selectedPermissions.includes(name)
    );

    if (allSelected) {
      onChange(
        selectedPermissions.filter((name) => !groupNames.includes(name))
      );
    } else {
      const merged = Array.from(new Set([...selectedPermissions, ...groupNames]));
      onChange(merged);
    }
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
        لا توجد مجموعات صلاحيات متاحة حالياً.
      </div>
    );
  }

  const activeGroupNames = activeGroup?.permissions.map((p) => p.name) ?? [];
  const isGroupAllSelected =
    activeGroupNames.length > 0 &&
    activeGroupNames.every((name) => selectedPermissions.includes(name));

  return (
    <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 min-w-0" dir="rtl">
      {/* Right Column (RTL): Groups List */}
      <div className="rounded-2xl border border-border bg-card p-2.5 space-y-1.5 min-w-0">
        {groups.map((group) => {
          const Icon = GROUP_ICONS[group.group] ?? Shield;
          const isActive = group.group === activeGroup?.group;
          const groupLabel = group.label || group.group;
          const groupSelectedCount = group.permissions.filter((perm) =>
            selectedPermissions.includes(perm.name)
          ).length;

          return (
            <button
              key={group.group}
              type="button"
              onClick={() => setSelectedGroupKey(group.group)}
              className={cn(
                "w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-right transition-colors cursor-pointer",
                isActive
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-transparent hover:bg-secondary/60 text-foreground"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Icon className="size-4.5 shrink-0" />
                <span className="text-sm font-bold truncate">
                  {groupLabel}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-bold shrink-0">
                {groupSelectedCount}/{group.permissions.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Left Column (RTL): Active Group Permissions Grid */}
      <div className="rounded-2xl border border-border bg-card p-3 space-y-3 min-w-0">
        {activeGroup && (
          <>
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-extrabold text-foreground">
                صلاحيات {activeGroup.label || activeGroup.group}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={handleToggleGroupAll}
                className="h-7 px-2.5 text-[11px] font-bold text-primary hover:bg-primary/10 rounded-lg cursor-pointer"
              >
                {isGroupAllSelected ? "إلغاء تحديد الكل" : "تحديد الكل"}
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 min-w-0">
              {activeGroup.permissions.map((permission) => {
                const isChecked = selectedPermissions.includes(permission.name);
                return (
                  <label
                    key={permission.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors cursor-pointer min-w-0",
                      isChecked
                        ? "border-primary/40 bg-primary/[0.03]"
                        : "border-border bg-surface hover:bg-secondary/30",
                      disabled && "opacity-60 cursor-not-allowed"
                    )}
                  >
                    <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                      {permission.label}
                    </span>
                    <Switch
                      checked={isChecked}
                      disabled={disabled}
                      onCheckedChange={(checked) =>
                        handleTogglePermission(permission.name, checked)
                      }
                    />
                  </label>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
