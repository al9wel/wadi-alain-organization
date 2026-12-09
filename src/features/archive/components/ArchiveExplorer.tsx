import { useState } from "react";
import { Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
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

  const sourceFolders = isGlobalSearching
    ? (globalSearchData?.data ?? [])
    : folders;

  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const userDepartments = user?.departments ?? [];
  const activeDeptIds = new Set(
    userDepartments
      .filter((dept) => dept.is_active && dept.user_is_active)
      .map((dept) => Number(dept.id))
  );

  // Separate accessible folders from locked department folders
  // (Backend now returns all department folders for archive.view users;
  // non-super-admins can only open General Folders or folders of their own active departments)
  const accessibleFolders: ArchiveFolder[] = [];
  const lockedDepartments: LockedDepartmentFolder[] = [];

  for (const item of sourceFolders) {
    const isDepartmentFolder = item.department_id !== null;
    const canOpen =
      isSuperAdmin ||
      !isDepartmentFolder ||
      activeDeptIds.has(Number(item.department_id));

    if (canOpen) {
      accessibleFolders.push(item);
      continue;
    }

    const deptId = Number(item.department_id);
    const matchingUserDept = userDepartments.find(
      (d) => Number(d.id) === deptId
    );
    const deptIsActive =
      item.department?.is_active ?? matchingUserDept?.is_active ?? true;

    let reason = `ليس لديك صلاحية الوصول إلى مجلد قسم «${item.name}» لأنه لا ينتمي إلى قسمك النشط.`;
    if (!deptIsActive) {
      reason = `قسم «${item.name}» موقوف حالياً ولا يمكن الوصول إلى مجلده.`;
    } else if (matchingUserDept && !matchingUserDept.user_is_active) {
      reason = `عضويتك موقوفة في قسم «${item.name}»؛ ليس لديك صلاحية فتح هذا المجلد.`;
    }

    lockedDepartments.push({
      departmentId: item.id,
      name: item.name,
      reason,
    });
  }

  const normalizedSearch = trimmedSearch.toLowerCase();

  const visibleFolders = accessibleFolders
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
    scopeFilter !== "general"
      ? lockedDepartments
          .filter(
            (locked) =>
              enableGlobalSearch ||
              !normalizedSearch ||
              locked.name.toLowerCase().includes(normalizedSearch)
          )
          .sort((a, b) => a.name.localeCompare(b.name, "ar"))
      : [];

  const totalVisible =
    visibleFolders.length + visibleLockedDepartments.length;

  const toolbarTitle = isGlobalSearching ? "نتائج البحث في الأرشيف" : title;
  const toolbarSubtitle = isGlobalSearching
    ? `تم العثور على ${totalVisible} مجلد مطابق لعبارة «${trimmedSearch}»`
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
