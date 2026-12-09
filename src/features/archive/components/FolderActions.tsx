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
  const isDepartmentSubfolder =
    !isRootFolder && !isDepartmentMainFolder && folder.department_id !== null;

  // Super Admin can rename any folder; non-super-admins can rename subfolders inside their departments
  // (General folders and protected system folders remain Super Admin only).
  const canRename =
    canUpdateFolders && (isSuperAdmin || isDepartmentSubfolder);

  // Root & Department Main Folders cannot be moved by anyone;
  // Super Admin can move any other folder, employees can move subfolders inside their departments.
  const canMove =
    canUpdateFolders &&
    !isRootFolder &&
    !isDepartmentMainFolder &&
    (isSuperAdmin || isDepartmentSubfolder);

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
