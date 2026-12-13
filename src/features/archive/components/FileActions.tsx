import {
  ExternalLink,
  Eye,
  FolderInput,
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
import { usePermission } from "@/hooks/usePermission";
import type { ArchiveFile } from "@/types";
import {
  getArchiveFileKind,
  isInlinePreviewableKind,
} from "../utils/fileHelpers";

interface FileActionsProps {
  file: ArchiveFile;
  onPreview: (file: ArchiveFile) => void;
  onRename: (file: ArchiveFile) => void;
  onMove: (file: ArchiveFile) => void;
  onShare: (file: ArchiveFile) => void;
  onDelete: (file: ArchiveFile) => void;
}

export function FileActions({
  file,
  onPreview,
  onRename,
  onMove,
  onShare,
  onDelete,
}: FileActionsProps) {
  const canUpdateFiles = usePermission(ACTIONS.ARCHIVE_UPDATE_FILES);
  const canDeleteFiles = usePermission(ACTIONS.ARCHIVE_DELETE_FILES);
  const canShare = usePermission(ACTIONS.SHARED_LINKS_CREATE);

  const kind = getArchiveFileKind(file.extension, file.mime_type);
  const canPreviewInline = isInlinePreviewableKind(kind);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={(e) => e.stopPropagation()}
          title="خيارات الملف"
          className="size-8 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary/70 cursor-pointer shrink-0"
        >
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem
          onClick={() => onPreview(file)}
          className="gap-2 text-xs font-bold"
        >
          {canPreviewInline ? (
            <Eye className="size-3.5 text-muted-foreground" />
          ) : (
            <ExternalLink className="size-3.5 text-muted-foreground" />
          )}
          <span>{canPreviewInline ? "معاينة الملف" : "فتح الملف"}</span>
        </DropdownMenuItem>

        {canShare && (
          <DropdownMenuItem
            onClick={() => onShare(file)}
            className="gap-2 text-xs font-bold"
          >
            <Share2 className="size-3.5 text-muted-foreground" />
            <span>مشاركة الرابط</span>
          </DropdownMenuItem>
        )}

        {canUpdateFiles && (
          <DropdownMenuItem
            onClick={() => onRename(file)}
            className="gap-2 text-xs font-bold"
          >
            <SquarePen className="size-3.5 text-muted-foreground" />
            <span>إعادة تسمية</span>
          </DropdownMenuItem>
        )}

        {canUpdateFiles && (
          <DropdownMenuItem
            onClick={() => onMove(file)}
            className="gap-2 text-xs font-bold"
          >
            <FolderInput className="size-3.5 text-muted-foreground" />
            <span>نقل إلى...</span>
          </DropdownMenuItem>
        )}

        {canDeleteFiles && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(file)}
              className="gap-2 text-xs font-bold text-rose-600 focus:text-rose-600 dark:text-rose-400"
            >
              <Trash2 className="size-3.5" />
              <span>حذف الملف</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
