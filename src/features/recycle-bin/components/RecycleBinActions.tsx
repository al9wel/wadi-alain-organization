import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { TrashedItem } from "@/types";
import { RestoreItemDialog } from "./RestoreItemDialog";
import { ForceDeleteItemDialog } from "./ForceDeleteItemDialog";

interface RecycleBinActionsProps {
  item: TrashedItem;
}

export function RecycleBinActions({ item }: RecycleBinActionsProps) {
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [forceDeleteOpen, setForceDeleteOpen] = useState(false);

  const canRestore = usePermission(ACTIONS.RECYCLE_BIN_RESTORE);
  const canForceDelete = usePermission(ACTIONS.RECYCLE_BIN_FORCE_DELETE);

  if (!canRestore && !canForceDelete) return null;

  return (
    <>
      <div className="flex items-center gap-2 shrink-0 justify-end">
        {canRestore && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRestoreOpen(true)}
            className="h-9 px-3.5 rounded-xl border-emerald-200 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 font-bold text-xs gap-1.5 cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
            <span>استعادة</span>
          </Button>
        )}

        {canForceDelete && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setForceDeleteOpen(true)}
            className="h-9 px-3.5 rounded-xl border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs gap-1.5 cursor-pointer"
          >
            <Trash2 className="size-3.5" />
            <span>حذف نهائي</span>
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
