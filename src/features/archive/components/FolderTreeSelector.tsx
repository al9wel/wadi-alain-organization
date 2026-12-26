import { Check, ChevronLeft } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { ArchiveFolder } from "@/types";
import { cn } from "@/lib/utils";
import {
  WindowsFolderIcon,
  type WindowsFolderVariant,
} from "./WindowsFolderIcon";

interface FolderTreeSelectorProps {
  rootFolder: ArchiveFolder;
  selectedTargetId: number | null;
  onSelectTarget: (targetFolder: ArchiveFolder) => void;
  movingFolderId?: number | null;
  currentParentId?: number | null;
  isSuperAdmin: boolean;
  activeDepartmentIds: number[];
}

function collectSubtreeIds(
  folder: ArchiveFolder,
  targetId?: number | null
): Set<number> {
  const result = new Set<number>();
  if (targetId == null) return result;

  const collectAll = (node: ArchiveFolder) => {
    result.add(Number(node.id));
    for (const child of node.children ?? []) {
      collectAll(child);
    }
  };

  const findAndCollect = (node: ArchiveFolder): boolean => {
    if (Number(node.id) === Number(targetId)) {
      collectAll(node);
      return true;
    }
    for (const child of node.children ?? []) {
      if (findAndCollect(child)) return true;
    }
    return false;
  };

  findAndCollect(folder);
  result.add(Number(targetId));
  return result;
}

interface TreeNodeProps {
  node: ArchiveFolder;
  rootFolderId: number;
  depth: number;
  selectedTargetId: number | null;
  blockedIds: Set<number>;
  currentParentId: number | null;
  isSuperAdmin: boolean;
  activeDepartmentIds: number[];
  parentDepartmentInactive?: boolean;
  onSelectTarget: (targetFolder: ArchiveFolder) => void;
}

function FolderTreeNode({
  node,
  rootFolderId,
  depth,
  selectedTargetId,
  blockedIds,
  currentParentId,
  isSuperAdmin,
  activeDepartmentIds,
  parentDepartmentInactive = false,
  onSelectTarget,
}: TreeNodeProps) {
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const isRoot = Number(node.id) === Number(rootFolderId) || node.parent_id === null;
  const isBlockedSubtree = blockedIds.has(Number(node.id));
  const isCurrentParent =
    currentParentId !== null && Number(node.id) === Number(currentParentId);
  const isInactiveDepartment =
    node.department_id !== null && node.department?.is_active === false;
  const isUnderInactiveDepartment =
    parentDepartmentInactive || isInactiveDepartment;

  // Deactivated departments are locked for everyone (including Super Admin).
  // Otherwise Super Admin can move anywhere; non-super-admins can move to Root, General Folders,
  // or folders belonging to their own active department(s).
  const isAllowedDestination =
    !isUnderInactiveDepartment &&
    (isSuperAdmin ||
      isRoot ||
      node.department_id === null ||
      activeDepartmentIds.includes(Number(node.department_id)));

  const isSelectable =
    !isBlockedSubtree && !isCurrentParent && isAllowedDestination;
  const isSelected =
    selectedTargetId !== null && Number(selectedTargetId) === Number(node.id);

  const variant: WindowsFolderVariant = isRoot
    ? "root"
    : Number(node.parent_id) === Number(rootFolderId) && node.department_id !== null
      ? "department"
      : node.department_id === null
        ? "general"
        : "subfolder";

  const rowButton = (
    <button
      type="button"
      disabled={!isSelectable}
      onClick={() => isSelectable && onSelectTarget(node)}
      className={cn(
        "flex-1 flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-right transition-colors min-w-0",
        isSelected && "bg-primary/10 text-primary ring-1 ring-primary/40",
        !isSelected &&
          isSelectable &&
          "hover:bg-secondary/70 text-foreground cursor-pointer",
        !isSelectable && "opacity-45 cursor-not-allowed text-muted-foreground"
      )}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <WindowsFolderIcon
          variant={variant}
          hasContents={hasChildren}
          size="sm"
        />
        <span className="text-xs sm:text-sm font-bold truncate">
          {node.name}
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isUnderInactiveDepartment && (
          <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 text-[10px] font-bold text-rose-700 dark:text-rose-400">
            قسم موقوف
          </span>
        )}
        {!isUnderInactiveDepartment && isCurrentParent && (
          <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
            الموقع الحالي
          </span>
        )}
        {!isUnderInactiveDepartment && isBlockedSubtree && (
          <span className="px-2 py-0.5 rounded-full bg-surface-alt border border-border text-[10px] font-bold text-muted-foreground">
            غير متاح
          </span>
        )}
        {isSelected && (
          <span className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
            <Check className="size-3 stroke-[3]" />
          </span>
        )}
      </div>
    </button>
  );

  if (!hasChildren) {
    return (
      <div
        className="flex items-center gap-1"
        style={{ paddingRight: `${depth * 18}px` }}
      >
        <span className="size-6 shrink-0" />
        {rowButton}
      </div>
    );
  }

  return (
    <Collapsible defaultOpen={depth < 2} className="space-y-1">
      <div
        className="flex items-center gap-1"
        style={{ paddingRight: `${depth * 18}px` }}
      >
        <CollapsibleTrigger asChild>
          <button
            type="button"
            aria-label={`توسيع أو طي ${node.name}`}
            className="size-6 rounded-lg hover:bg-secondary flex items-center justify-center text-muted-foreground shrink-0 cursor-pointer [&[data-state=open]>svg]:-rotate-90"
          >
            <ChevronLeft className="size-3.5 transition-transform duration-150" />
          </button>
        </CollapsibleTrigger>
        {rowButton}
      </div>

      <CollapsibleContent className="space-y-1">
        {children.map((child) => (
          <FolderTreeNode
            key={child.id}
            node={child}
            rootFolderId={rootFolderId}
            depth={depth + 1}
            selectedTargetId={selectedTargetId}
            blockedIds={blockedIds}
            currentParentId={currentParentId}
            isSuperAdmin={isSuperAdmin}
            activeDepartmentIds={activeDepartmentIds}
            parentDepartmentInactive={isUnderInactiveDepartment}
            onSelectTarget={onSelectTarget}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function FolderTreeSelector({
  rootFolder,
  selectedTargetId,
  onSelectTarget,
  movingFolderId = null,
  currentParentId = null,
  isSuperAdmin,
  activeDepartmentIds,
}: FolderTreeSelectorProps) {
  const blockedIds = collectSubtreeIds(rootFolder, movingFolderId);

  return (
    <div
      className="rounded-2xl border border-border bg-surface-alt/40 p-2.5 max-h-[320px] overflow-y-auto space-y-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      dir="rtl"
    >
      <FolderTreeNode
        node={rootFolder}
        rootFolderId={Number(rootFolder.id)}
        depth={0}
        selectedTargetId={selectedTargetId}
        blockedIds={blockedIds}
        currentParentId={currentParentId}
        isSuperAdmin={isSuperAdmin}
        activeDepartmentIds={activeDepartmentIds}
        onSelectTarget={onSelectTarget}
      />
    </div>
  );
}
