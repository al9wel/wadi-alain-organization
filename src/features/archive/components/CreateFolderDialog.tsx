import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { ArchiveBreadcrumbItem } from "@/types";
import { useCreateArchiveFolder } from "../hooks/useCreateArchiveFolder";
import { FolderForm } from "./FolderForm";

interface CreateFolderDialogProps {
  parentId?: number | null;
  inheritedDepartmentName?: string | null;
  locationBreadcrumbs?: ArchiveBreadcrumbItem[];
  buttonLabel?: string;
}

export function CreateFolderDialog({
  parentId = null,
  inheritedDepartmentName = null,
  locationBreadcrumbs = [],
  buttonLabel = "مجلد جديد",
}: CreateFolderDialogProps) {
  const [open, setOpen] = useState(false);
  const canCreateFolders = usePermission(ACTIONS.ARCHIVE_CREATE_FOLDERS);
  const { mutate: createFolder, isPending } = useCreateArchiveFolder();

  if (!canCreateFolders) return null;

  const handleCreate = (name: string) => {
    createFolder(
      {
        name,
        parent_id: parentId ?? undefined,
      },
      {
        onSuccess: (res) => {
          toast.success(res.message || "تم إنشاء المجلد بنجاح");
          setOpen(false);
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر إنشاء المجلد");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button
          type="button"
          className="h-11 px-5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs gap-2 shrink-0 cursor-pointer"
        >
          <FolderPlus className="size-4" />
          <span>{buttonLabel}</span>
        </Button>
      </DialogTrigger>

      <DialogContent
        className="sm:max-w-[540px] p-6 sm:p-7 rounded-3xl overflow-x-hidden max-h-[92vh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        dir="rtl"
      >
        <DialogHeader className="space-y-3 text-right">
          <div className="flex items-center gap-3.5">
            <div className="size-12 rounded-2xl bg-secondary flex items-center justify-center text-primary shrink-0">
              <FolderPlus className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-xl sm:text-2xl font-extrabold text-foreground">
                إنشاء مجلد جديد
              </DialogTitle>
              <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                اكتب اسماً واضحاً يسهّل الوصول إلى المجلد لاحقاً
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <FolderForm
          key={open ? `create-${parentId ?? "root"}` : "closed"}
          mode="create"
          locationBreadcrumbs={locationBreadcrumbs}
          inheritedDepartmentName={inheritedDepartmentName}
          onSubmit={handleCreate}
          onCancel={() => setOpen(false)}
          isLoading={isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
