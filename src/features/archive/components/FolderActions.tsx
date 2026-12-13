import { Link } from "react-router-dom";
import {
  FolderInput,
  FolderOpen,
  MoreHorizontal,
  Share2,
  SquarePen,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { ArchiveFolder } from "@/types";

interface FolderActionsProps {
  folder: ArchiveFolder;
  rootFolderId?: number | null;
  onRename: (folder: ArchiveFolder) => void;
  onMove: (folder: ArchiveFolder) => void;
  onShare: (folder: ArchiveFolder) => void;
  onDelete: (folder: ArchiveFolder) => void;
}

export function FolderActions({
  folder,
  rootFolderId,
  onRename,
  onMove,
  onShare,
  onDelete,
}: FolderActionsProps) {
  const { user } = useAuth();
  const canUpdateFolders = usePermission(ACTIONS.ARCHIVE_UPDATE_FOLDERS);
  const canDeleteFolders = usePermission(ACTIONS.ARCHIVE_DELETE_FOLDERS);
  const canCreateShare = usePermission(ACTIONS.SHARED_LINKS_CREATE);

  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const isRootFolder = folder.parent_id === null;
  const isDepartmentMainFolder =
    rootFolderId != null &&
    Number(folder.parent_id) === Number(rootFolderId) &&
    folder.department_id !== null;

  // Aligned 1:1 with backend ArchiveFolderAccessGuard & SharedLinkAccessGuard:
  const canRename =
    canUpdateFolders &&
    (isSuperAdmin || (!isRootFolder && !isDepartmentMainFolder));

  const canMove =
    canUpdateFolders && !isRootFolder && !isDepartmentMainFolder;

  const canShare = canCreateShare && !isRootFolder;

  const canDelete =
    canDeleteFolders && !isRootFolder && !isDepartmentMainFolder;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => e.stopPropagation()}
          title="خيارات المجلد"
          className="size-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/70 cursor-pointer shrink-0"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild className="gap-2 text-xs font-bold">
          <Link to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(folder.id)}>
            <FolderOpen className="size-3.5 text-muted-foreground" />
            <span>فتح المجلد</span>
          </Link>
        </DropdownMenuItem>

        {canShare && (
          <DropdownMenuItem
            onClick={() => onShare(folder)}
            className="gap-2 text-xs font-bold"
          >
            <Share2 className="size-3.5 text-muted-foreground" />
            <span>مشاركة الرابط</span>
          </DropdownMenuItem>
        )}

        {canRename && (
          <DropdownMenuItem
            onClick={() => onRename(folder)}
            className="gap-2 text-xs font-bold"
          >
            <SquarePen className="size-3.5 text-muted-foreground" />
            <span>إعادة تسمية</span>
          </DropdownMenuItem>
        )}

        {canMove && (
          <DropdownMenuItem
            onClick={() => onMove(folder)}
            className="gap-2 text-xs font-bold"
          >
            <FolderInput className="size-3.5 text-muted-foreground" />
            <span>نقل إلى...</span>
          </DropdownMenuItem>
        )}

        {canDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(folder)}
              className="gap-2 text-xs font-bold text-rose-600 focus:text-rose-600 dark:text-rose-400"
            >
              <Trash2 className="size-3.5" />
              <span>حذف المجلد</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
