import { useState } from "react";
import { FolderInput, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import type { ArchiveFile, ArchiveFolder } from "@/types";
import { useArchiveFolderDetails } from "../hooks/useArchiveFolderDetails";
import { useMoveArchiveFiles } from "../hooks/useMoveArchiveFiles";
import { FolderTreeSelector } from "./FolderTreeSelector";

interface MoveFileDialogProps {
  files: ArchiveFile[];
  rootFolderId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function MoveFileDialog({
  files,
  rootFolderId,
  open,
  onOpenChange,
  onSuccess,
}: MoveFileDialogProps) {
  const { user } = useAuth();
  const [selectedTarget, setSelectedTarget] = useState<ArchiveFolder | null>(
    null
  );

  const { data: rootTreeRes, isPending: isLoadingTree } =
    useArchiveFolderDetails(rootFolderId, open && Boolean(rootFolderId));
  const { mutate: moveFiles, isPending: isMoving } = useMoveArchiveFiles();

  const isMulti = files.length > 1;
  const firstFile = files[0] ?? null;

  const activeDepartmentIds = (user?.departments ?? [])
    .filter((dept) => dept.is_active && dept.user_is_active)
    .map((dept) => Number(dept.id));

  const handleOpenChange = (next: boolean) => {
    if (isMoving) return;
    if (!next) setSelectedTarget(null);
    onOpenChange(next);
  };

  const handleConfirmMove = () => {
    if (files.length === 0 || !selectedTarget) return;

    const targetFolderId =
      rootFolderId !== null && Number(selectedTarget.id) === Number(rootFolderId)
        ? null
        : Number(selectedTarget.id);

    moveFiles(
      {
        file_ids: files.map((file) => file.id),
        target_folder_id: targetFolderId,
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message ||
              (isMulti
                ? `تم نقل ${files.length} ملفات بنجاح`
                : `تم نقل الملف «${firstFile?.original_name ?? ""}» بنجاح`)
          );
          setSelectedTarget(null);
          onSuccess?.();
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر نقل الملفات");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-[580px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <FolderInput className="size-6" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                {isMulti ? `نقل ${files.length} ملفات` : "نقل الملف"}
              </DialogTitle>
              <DialogDescription
                className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                title={firstFile?.original_name}
              >
                {isMulti
                  ? `اختر المجلد الوجهة لنقل ${files.length} ملفات محددة إليه من شجرة الأرشيف`
                  : `اختر المجلد الوجهة لنقل «${firstFile?.original_name}» إليه من شجرة الأرشيف`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-1 min-w-0">
          {isLoadingTree ? (
            <div className="h-[220px] flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-border bg-surface-alt/40">
              <Loader2 className="size-6 animate-spin text-primary" />
              <p className="text-xs text-muted-foreground">
                جاري تحميل شجرة المجلدات...
              </p>
            </div>
          ) : rootTreeRes?.data && firstFile ? (
            <FolderTreeSelector
              rootFolder={rootTreeRes.data}
              selectedTargetId={selectedTarget?.id ?? null}
              onSelectTarget={setSelectedTarget}
              currentParentId={firstFile.folder_id}
              isSuperAdmin={Boolean(user?.isSuperAdmin)}
              activeDepartmentIds={activeDepartmentIds}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              تعذر تحميل شجرة المجلدات المتاحة حالياً.
            </div>
          )}

          {selectedTarget && firstFile && (
            <div className="rounded-xl border border-primary/25 bg-primary/[0.04] px-3.5 py-2.5 text-xs text-right space-y-0.5 min-w-0">
              <p className="font-bold text-muted-foreground">الوجهة المحددة:</p>
              <p className="font-extrabold text-primary [overflow-wrap:anywhere]">
                {isMulti
                  ? `سيتم نقل ${files.length} ملفات داخل «${selectedTarget.name}»`
                  : `سيتم نقل «${firstFile.original_name}» داخل «${selectedTarget.name}»`}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <Button
              type="button"
              variant="outline"
              disabled={isMoving}
              onClick={() => handleOpenChange(false)}
              className="h-10 px-5 rounded-xl border-border font-bold text-xs sm:text-sm cursor-pointer"
            >
              إلغاء
            </Button>
            <Button
              type="button"
              disabled={!selectedTarget || isMoving}
              onClick={handleConfirmMove}
              className="h-10 px-6 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs cursor-pointer"
            >
              {isMoving ? (
                <>
                  <Loader2 className="size-4 animate-spin ml-2" />
                  <span>جاري النقل...</span>
                </>
              ) : (
                <span>{isMulti ? `نقل ${files.length} ملفات` : "نقل الملف"}</span>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
