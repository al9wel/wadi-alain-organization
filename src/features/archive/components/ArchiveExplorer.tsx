import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { useDepartments } from "@/features/departments/hooks/useDepartments";
import type {
  ArchiveBreadcrumbItem,
  ArchiveFolder,
  LockedDepartmentFolder,
} from "@/types";
import { useArchiveFolders } from "../hooks/useArchiveFolders";
import { ArchivePathBar } from "./ArchivePathBar";
import {
  ArchiveToolbar,
  type ArchiveFolderScopeFilter,
  type ArchiveSortBy,
  type ArchiveViewMode,
} from "./ArchiveToolbar";
import { ArchiveExplorerList } from "./ArchiveExplorerList";
import { RenameFolderDialog } from "./RenameFolderDialog";
import { MoveFolderDialog } from "./MoveFolderDialog";

interface ArchiveExplorerProps {
  folders: ArchiveFolder[];
  rootFolderId: number | null;
  breadcrumbs: ArchiveBreadcrumbItem[];
  parentUrl?: string | null;
  title: string;
  subtitle?: string;
  isRootContents?: boolean;
  enableGlobalSearch?: boolean;
  searchPlaceholder?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function ArchiveExplorer({
  folders,
  rootFolderId,
  breadcrumbs,
  parentUrl = null,
  title,
  subtitle,
  isRootContents = false,
  enableGlobalSearch = false,
  searchPlaceholder = "ابحث في المجلدات...",
  emptyTitle,
  emptyDescription,
}: ArchiveExplorerProps) {
  const { user } = useAuth();
  const canViewDepartments = usePermission(ACTIONS.DEPARTMENTS_VIEW);

  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("grid");
  const [sortBy, setSortBy] = useState<ArchiveSortBy>("name");
  const [scopeFilter, setScopeFilter] =
    useState<ArchiveFolderScopeFilter>("all");
  const [renamingFolder, setRenamingFolder] = useState<ArchiveFolder | null>(
    null
  );
  const [movingFolder, setMovingFolder] = useState<ArchiveFolder | null>(null);

  const trimmedSearch = searchQuery.trim();
  const isGlobalSearching = enableGlobalSearch && trimmedSearch.length > 0;

  // Global cross-level search (used on top-level ArchivePage when user types a query)
  const { data: globalSearchData, isFetching: isSearchingGlobal } =
    useArchiveFolders(
      { search: trimmedSearch, all_levels: true, per_page: 100 },
      isGlobalSearching
    );

  // Load departments list only at Root contents for non-super-admins (to show locked department folders)
  const shouldLoadDepartments =
    isRootContents && !user?.isSuperAdmin && canViewDepartments;
  const { data: departmentsData } = useDepartments(shouldLoadDepartments);

  const sourceFolders = isGlobalSearching
    ? (globalSearchData?.data ?? [])
    : folders;

  // Build locked department folders for non-super-admins inside Root Folder
  const lockedDepartments: LockedDepartmentFolder[] = [];
  if (isRootContents && !user?.isSuperAdmin) {
    const accessibleDeptIds = new Set(
      folders
        .map((item) => item.department_id)
        .filter((id): id is number => id !== null)
    );
    const seenDeptIds = new Set<number>();

    for (const userDept of user?.departments ?? []) {
      const deptId = Number(userDept.id);
      if (accessibleDeptIds.has(deptId) || seenDeptIds.has(deptId)) continue;
      seenDeptIds.add(deptId);
      lockedDepartments.push({
        departmentId: deptId,
        name: userDept.name,
        reason: !userDept.is_active
          ? `قسم «${userDept.name}» موقوف حالياً ولا يمكن الوصول إلى مجلده.`
          : `عضويتك موقوفة في قسم «${userDept.name}»؛ ليس لديك صلاحية فتح هذا المجلد.`,
      });
    }

    for (const dept of departmentsData?.data ?? []) {
      const deptId = Number(dept.id);
      if (accessibleDeptIds.has(deptId) || seenDeptIds.has(deptId)) continue;
      seenDeptIds.add(deptId);
      lockedDepartments.push({
        departmentId: deptId,
        name: dept.name,
        reason: !dept.is_active
          ? `قسم «${dept.name}» موقوف حالياً ولا يمكن الوصول إلى مجلده.`
          : `ليس لديك صلاحية الوصول إلى مجلد قسم «${dept.name}» لأنه لا ينتمي إلى قسمك النشط.`,
      });
    }
  }

  const normalizedSearch = trimmedSearch.toLowerCase();

  const visibleFolders = sourceFolders
    .filter((item) => {
      if (isRootContents) {
        if (scopeFilter === "departments" && item.department_id === null) {
          return false;
        }
        if (scopeFilter === "general" && item.department_id !== null) {
          return false;
        }
      }
      if (
        !enableGlobalSearch &&
        normalizedSearch &&
        !item.name.toLowerCase().includes(normalizedSearch)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "newest") {
        return (b.created_at ?? "").localeCompare(a.created_at ?? "");
      }
      return a.name.localeCompare(b.name, "ar");
    });

  const visibleLockedDepartments =
    isRootContents && scopeFilter !== "general"
      ? lockedDepartments.filter(
          (locked) =>
            !normalizedSearch ||
            locked.name.toLowerCase().includes(normalizedSearch)
        )
      : [];

  const totalVisible =
    visibleFolders.length + visibleLockedDepartments.length;

  const toolbarTitle = isGlobalSearching ? "نتائج البحث في الأرشيف" : title;
  const toolbarSubtitle = isGlobalSearching
    ? `تم العثور على ${visibleFolders.length} مجلد مطابق لعبارة «${trimmedSearch}»`
    : (subtitle ??
      `${totalVisible} ${totalVisible === 1 ? "مجلد" : "مجلدات"}`);

  return (
    <>
      <div
        className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs"
        dir="rtl"
      >
        <ArchivePathBar breadcrumbs={breadcrumbs} parentUrl={parentUrl} />

        {/* Search + Toolbar */}
        <div className="px-4 sm:px-6 pt-4">
          <div className="relative max-w-sm">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 pl-4 pr-10 rounded-xl bg-surface-alt/40 border-border text-sm"
            />
            <Search className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        <ArchiveToolbar
          title={toolbarTitle}
          subtitle={toolbarSubtitle}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          showScopeTabs={isRootContents}
          scopeFilter={scopeFilter}
          onScopeFilterChange={setScopeFilter}
        />

        {isSearchingGlobal ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-muted-foreground text-xs sm:text-sm">
              جاري البحث في الأرشيف...
            </p>
          </div>
        ) : (
          <ArchiveExplorerList
            folders={visibleFolders}
            lockedDepartments={visibleLockedDepartments}
            rootFolderId={rootFolderId}
            viewMode={viewMode}
            onRename={(folder) => setRenamingFolder(folder)}
            onMove={(folder) => setMovingFolder(folder)}
            emptyTitle={
              trimmedSearch ? "لا توجد مجلدات مطابقة لبحثك" : emptyTitle
            }
            emptyDescription={
              trimmedSearch
                ? "جرّب البحث باسم آخر أو امسح مربع البحث."
                : emptyDescription
            }
          />
        )}
      </div>

      <RenameFolderDialog
        folder={renamingFolder}
        open={Boolean(renamingFolder)}
        onOpenChange={(open) => !open && setRenamingFolder(null)}
      />

      <MoveFolderDialog
        folder={movingFolder}
        rootFolderId={rootFolderId}
        open={Boolean(movingFolder)}
        onOpenChange={(open) => !open && setMovingFolder(null)}
      />
    </>
  );
}
