import { SquarePen } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ArchiveFile } from "@/types";
import { useUpdateArchiveFile } from "../hooks/useUpdateArchiveFile";
import { FileNameForm } from "./FileNameForm";

interface RenameFileDialogProps {
  file: ArchiveFile | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenameFileDialog({
  file,
  open,
  onOpenChange,
}: RenameFileDialogProps) {
  const { mutate: updateFile, isPending } = useUpdateArchiveFile();

  const handleRename = (originalName: string) => {
    if (!file) return;
    updateFile(
      { id: file.id, payload: { original_name: originalName } },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم تحديث اسم الملف بنجاح");
          onOpenChange(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر تحديث اسم الملف");
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !isPending && onOpenChange(next)}
    >
      <DialogContent
        className="sm:max-w-[520px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right min-w-0 pl-8">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <SquarePen className="size-5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-xl font-extrabold text-foreground">
                إعادة تسمية الملف
              </DialogTitle>
              <DialogDescription
                className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate"
                title={file?.original_name}
              >
                تعديل اسم الملف «{file?.original_name}»
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {file && (
          <FileNameForm
            key={`rename-file-${file.id}-${open ? "open" : "closed"}`}
            initialOriginalName={file.original_name}
            extension={file.extension}
            onSubmit={handleRename}
            onCancel={() => onOpenChange(false)}
            isLoading={isPending}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
