import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { TrashedItem } from "@/types";
import { RestoreItemDialog } from "./RestoreItemDialog";
import { ForceDeleteItemDialog } from "./ForceDeleteItemDialog";

interface RecycleBinActionsProps {
  item: TrashedItem;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export function RecycleBinActions({
  item,
  isExpanded = false,
  onToggleExpand,
}: RecycleBinActionsProps) {
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [forceDeleteOpen, setForceDeleteOpen] = useState(false);

  const canRestore = usePermission(ACTIONS.RECYCLE_BIN_RESTORE);
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);

  const isFolder = item.item_type === "folder";
  const hasNestedContents =
    isFolder &&
    ((item.trashed_children_count ?? 0) > 0 ||
      (item.trashed_files_count ?? 0) > 0);

  if (!hasNestedContents && !canRestore && !canForceDelete) return null;

  return (
    <>
      <div className="flex items-center flex-wrap gap-2 shrink-0 justify-end">
        {canRestore && (
          <Button
            type="button"
            size="sm"
            onClick={() => setRestoreOpen(true)}
            className="h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>{hasNestedContents ? "استعادة مع المحتويات" : "استعادة"}</span>
          </Button>
        )}

        {canForceDelete && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setForceDeleteOpen(true)}
            className="h-10 px-4 rounded-xl bg-[#faebe9] dark:bg-rose-950/50 text-[#8c2a22] dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 font-bold text-xs gap-1.5 cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            <span>حذف نهائي</span>
          </Button>
        )}

        {hasNestedContents && onToggleExpand && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            title={isExpanded ? "إخفاء المحتويات" : "عرض المحتويات"}
            onClick={onToggleExpand}
            className="size-10 rounded-xl border-border bg-card hover:bg-secondary cursor-pointer shrink-0"
          >
            {isExpanded ? (
              <ChevronUp className="size-4" />
            ) : (
              <ChevronDown className="size-4" />
            )}
          </Button>
        )}
      </div>

      <RestoreItemDialog
        item={item}
        open={restoreOpen}
        onOpenChange={setRestoreOpen}
      />

      <ForceDeleteItemDialog
        item={item}
        open={forceDeleteOpen}
        onOpenChange={setForceDeleteOpen}
      />
    </>
  );
}
