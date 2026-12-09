import { Link } from "react-router-dom";
import {
  FolderInput,
  FolderOpen,
  MoreHorizontal,
  SquarePen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
}

export function FolderActions({
  folder,
  rootFolderId,
  onRename,
  onMove,
}: FolderActionsProps) {
  const { user } = useAuth();
  const canUpdateFolders = usePermission(ACTIONS.ARCHIVE_UPDATE_FOLDERS);

  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const isRootFolder = folder.parent_id === null;
  const isDepartmentMainFolder =
    rootFolderId != null &&
    Number(folder.parent_id) === Number(rootFolderId) &&
    folder.department_id !== null;

  // Aligned 1:1 with backend ArchiveFolderAccessGuard:
  // - Super Admin can rename ANY folder (including Root & Department Main Folders).
  // - Non-super-admins with archive.update-folders can rename General Folders AND subfolders of their active departments.
  const canRename =
    canUpdateFolders &&
    (isSuperAdmin || (!isRootFolder && !isDepartmentMainFolder));

  // - Root Folder and Department Main Folders cannot be moved by anyone.
  // - Any user with archive.update-folders can move General Folders and subfolders of their active departments.
  const canMove =
    canUpdateFolders && !isRootFolder && !isDepartmentMainFolder;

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
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
