import { SquarePen } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ArchiveFolder } from "@/types";
import { useUpdateArchiveFolder } from "../hooks/useUpdateArchiveFolder";
import { FolderForm } from "./FolderForm";

interface RenameFolderDialogProps {
  folder: ArchiveFolder | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenameFolderDialog({
  folder,
  open,
  onOpenChange,
}: RenameFolderDialogProps) {
  const { mutate: updateFolder, isPending } = useUpdateArchiveFolder();

  const handleRename = (name: string) => {
    if (!folder) return;
    updateFolder(
      { id: folder.id, payload: { name } },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث اسم المجلد بنجاح");
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث اسم المجلد");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && onOpenChange(next)}>
      <DialogContent
        className="sm:max-w-[520px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <SquarePen className="size-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                إعادة تسمية المجلد
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                تعديل اسم المجلد «{folder?.name}»
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {folder && (
          <FolderForm
            key={`rename-${folder.id}-${open ? "open" : "closed"}`}
            mode="rename"
            initialName={folder.name}
            onSubmit={handleRename}
            onCancel={() => onOpenChange(false)}
            isLoading={isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
