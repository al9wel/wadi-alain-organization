import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Search,
  ShieldCheck,
  Trash2,
  Users as UsersIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/common/UserAvatar";
import { ACTIONS } from "@/constants/permissions";
import { SYSTEM_ROLES } from "@/constants/roles";
import { useUsers } from "@/features/users/hooks/users/useUsers";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useAssignTemplate } from "../hooks/useAssignTemplate";
import { useSyncUserRoles } from "../hooks/useSyncUserRoles";
import type { RoleTemplate } from "@/types";
import { cn } from "@/lib/utils";

interface AssignRoleUsersDialogProps {
  role: RoleTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AssignRoleUsersDialog = ({
  role,
  open,
  onOpenChange,
}: AssignRoleUsersDialogProps) => {
  const { user: currentUser } = useAuth();
  const canViewUsers = usePermission(ACTIONS.USERS_VIEW);
  const canAssignRoles = usePermission(ACTIONS.USERS_ASSIGN_ROLES);

  const [showAssignedList, setShowAssignedList] = useState(true);
  const [showAddUsersList, setShowAddUsersList] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);

  const { data: usersData, isPending: isLoadingUsers } = useUsers(
    open && canViewUsers && canAssignRoles
  );
  const { mutate: assignTemplate, isPending: isAssigning } =
    useAssignTemplate();
  const { mutate: syncUserRoles, isPending: isDetaching } = useSyncUserRoles();

  if (!role || !canAssignRoles) return null;

  const allUsers = usersData?.data ?? [];
  const assignedUsers = allUsers.filter((u) =>
    u.roles?.some((r) => r.id === role.id)
  );

  const availableUsers = allUsers.filter((u) => {
    const alreadyAssigned = u.roles?.some((r) => r.id === role.id);
    if (alreadyAssigned) return false;
    if (String(u.id) === String(currentUser?.id)) return false;

    const targetIsSuperAdmin = u.roles?.some(
      (r) => r.name === SYSTEM_ROLES.SUPER_ADMIN
    );
    if (targetIsSuperAdmin && !currentUser?.isSuperAdmin) return false;

    if (!searchQuery.trim()) return true;
    const query = searchQuery.trim().toLowerCase();
    return (
      u.name.toLowerCase().includes(query) ||
      u.user_name.toLowerCase().includes(query) ||
      u.phone.toLowerCase().includes(query)
    );
  });

  const handleOpenChange = (next: boolean) => {
    if (isAssigning || isDetaching) return;
    if (!next) {
      setSelectedUserIds([]);
      setSearchQuery("");
    }
    onOpenChange(next);
  };

  const handleToggleUser = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleDetachUser = (userId: number) => {
    const targetUser = assignedUsers.find((u) => Number(u.id) === userId);
    const remainingRoleIds = (targetUser?.roles ?? [])
      .filter((r) => r.id !== role.id)
      .map((r) => r.id);

    syncUserRoles(
      {
        userId,
        payload: { role_ids: remainingRoleIds },
      },
      {
        onSuccess: (response) => {
          toast.success(response.message || "تم فك ارتباط المستخدم من المسمى");
        },
        onError: (error: Error) => {
          toast.error(error.message || "تعذر إزالة المستخدم من المسمى");
        },
      }
    );
  };

  const handleSaveNewAssignments = () => {
    if (selectedUserIds.length === 0) {
      onOpenChange(false);
      return;
    }

    assignTemplate(
      {
        user_ids: selectedUserIds,
        role_ids: [role.id],
      },
      {
        onSuccess: (response) => {
          toast.success(
            response.message || "تم تطبيق المسمى الوظيفي على المستخدمين المحددين"
          );
          setSelectedUserIds([]);
          onOpenChange(false);
        },
        onError: (error: Error) => {
          toast.error(error.message || "تعذر إسناد المسمى الوظيفي");
        },
      }
    );
  };

  const isBusy = isAssigning || isDetaching;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[580px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <ShieldCheck className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                {role.label || role.name}
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                إدارة المستخدمين المرتبطين بهذا المسمى الوظيفي
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {!canViewUsers ? (
          <div className="rounded-2xl border border-border bg-surface-alt p-5 text-xs font-bold text-muted-foreground text-center">
            تحتاج إلى صلاحية عرض المستخدمين (users.view) لعرض وإسناد المستخدمين.
          </div>
        ) : isLoadingUsers ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <Loader2 className="size-6 animate-spin text-primary" />
            <p className="text-xs text-muted-foreground font-bold">
              جاري جلب قائمة المستخدمين...
            </p>
          </div>
        ) : (
          <div className="space-y-4 min-w-0">
            {/* Section 1: Currently Assigned Users */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAssignedList((prev) => !prev)}
                className="w-full p-4 flex items-center justify-between gap-3 text-right cursor-pointer hover:bg-surface-alt/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-11 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                    <ShieldCheck className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-extrabold text-foreground">
                        {role.label || role.name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-accent text-accent-foreground text-[11px] font-bold">
                        {assignedUsers.length} مستخدم
                      </span>
                    </div>
                    <p className="text-[11px] font-bold text-muted-foreground truncate">
                      عرض المستخدمين الذين يحملون هذا المسمى حالياً
                    </p>
                  </div>
                </div>
                <div className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground shrink-0">
                  {showAssignedList ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </div>
              </button>

              {showAssignedList && (
                <div className="border-t border-border p-3 space-y-2 max-h-[220px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {assignedUsers.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4 font-bold">
                      لا يوجد مستخدمون مرتبطون بهذا المسمى حالياً
                    </p>
                  ) : (
                    assignedUsers.map((assignedUser) => {
                      const isSelf =
                        String(assignedUser.id) === String(currentUser?.id);

                      return (
                        <div
                          key={assignedUser.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <UserAvatar
                              src={assignedUser.image}
                              name={assignedUser.name}
                              className="size-8"
                              fallbackClassName="text-xs"
                            />
                            <div className="min-w-0 text-right">
                              <p className="text-xs font-extrabold text-foreground truncate">
                                {assignedUser.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground truncate">
                                {assignedUser.phone}
                              </p>
                            </div>
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isBusy || isSelf}
                            title={
                              isSelf
                                ? "لا يمكنك تعديل دور حسابك الشخصي"
                                : "إزالة من المسمى الوظيفي"
                            }
                            onClick={() =>
                              handleDetachUser(Number(assignedUser.id))
                            }
                            className="size-8 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer shrink-0"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Section 2: Add Multiple Users to This Template */}
            <div className="rounded-2xl border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setShowAddUsersList((prev) => !prev)}
                className="w-full p-4 flex items-center justify-between gap-3 text-right cursor-pointer hover:bg-surface-alt/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-11 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                    <UsersIcon className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm sm:text-base font-extrabold text-foreground">
                        إضافة مستخدمين
                      </span>
                      {selectedUserIds.length > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
                          محدد: {selectedUserIds.length}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-bold text-muted-foreground truncate">
                      حدّد المستخدمين لإسناد هذا المسمى الوظيفي لهم (يحل محل أي مسمى سابق)
                    </p>
                  </div>
                </div>
                <div className="size-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground shrink-0">
                  {showAddUsersList ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </div>
              </button>

              {showAddUsersList && (
                <div className="border-t border-border p-3 space-y-3">
                  <div className="relative">
                    <Search className="size-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ابحث بالاسم أو الهاتف..."
                      className="h-9 pr-9 rounded-xl text-xs"
                    />
                  </div>

                  <div className="space-y-1.5 max-h-[210px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {availableUsers.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-4 font-bold">
                        لا يوجد مستخدمون آخرون متاحون للإسناد
                      </p>
                    ) : (
                      availableUsers.map((candidate) => {
                        const candidateId = Number(candidate.id);
                        const isChecked = selectedUserIds.includes(candidateId);
                        const currentRole = candidate.roles?.[0];

                        return (
                          <div
                            key={candidate.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleToggleUser(candidateId)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleToggleUser(candidateId);
                              }
                            }}
                            className={cn(
                              "flex items-center justify-between gap-3 rounded-xl border px-3 py-2 cursor-pointer transition-colors",
                              isChecked
                                ? "border-primary/40 bg-primary/[0.04]"
                                : "border-border hover:bg-surface-alt/50"
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Checkbox
                                checked={isChecked}
                                onCheckedChange={() =>
                                  handleToggleUser(candidateId)
                                }
                                onClick={(e) => e.stopPropagation()}
                              />
                              <UserAvatar
                                src={candidate.image}
                                name={candidate.name}
                                className="size-8"
                                fallbackClassName="text-xs"
                              />
                              <div className="min-w-0 text-right">
                                <p className="text-xs font-extrabold text-foreground truncate">
                                  {candidate.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground truncate">
                                  {candidate.phone}
                                </p>
                              </div>
                            </div>

                            {currentRole && (
                              <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground shrink-0">
                                {currentRole.label || currentRole.name}
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button
            type="button"
            disabled={isBusy || selectedUserIds.length === 0}
            onClick={handleSaveNewAssignments}
            className="flex-1 h-12 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 cursor-pointer"
          >
            {isAssigning && <Loader2 className="size-4 animate-spin" />}
            <span>
              حفظ{" "}
              {selectedUserIds.length > 0 ? `(${selectedUserIds.length})` : ""}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isBusy}
            onClick={() => handleOpenChange(false)}
            className="sm:w-[150px] h-12 rounded-2xl border-border font-bold text-sm cursor-pointer"
          >
            إلغاء
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
