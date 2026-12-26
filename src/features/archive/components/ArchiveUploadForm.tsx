import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderOpen, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants/routes";
import { useAuth } from "@/hooks/useAuth";
import type { ArchiveFolder } from "@/types";
import {
  useUploadArchiveFiles,
  type UploadFileStepStatus,
} from "../hooks/useUploadArchiveFiles";
import { FolderTreeSelector } from "./FolderTreeSelector";
import { ArchiveUploadDropzone } from "./ArchiveUploadDropzone";
import {
  ArchiveUploadQueue,
  type QueuedUploadItem,
} from "./ArchiveUploadQueue";

function findFolderInTree(
  node: ArchiveFolder,
  targetId: number
): ArchiveFolder | null {
  if (Number(node.id) === Number(targetId)) return node;
  for (const child of node.children ?? []) {
    const found = findFolderInTree(child, targetId);
    if (found) return found;
  }
  return null;
}

interface ArchiveUploadFormProps {
  rootTree: ArchiveFolder;
  initialFolderId?: number | null;
}

export function ArchiveUploadForm({
  rootTree,
  initialFolderId = null,
}: ArchiveUploadFormProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { mutate: uploadFiles, isPending: isUploading } =
    useUploadArchiveFiles();

  const [selectedFolder, setSelectedFolder] = useState<ArchiveFolder>(() => {
    if (initialFolderId) {
      const found = findFolderInTree(rootTree, initialFolderId);
      const isInactiveDept =
        found !== null &&
        found.department_id !== null &&
        found.department?.is_active === false;
      if (found && !isInactiveDept) return found;
    }
    return rootTree;
  });
  const [queue, setQueue] = useState<QueuedUploadItem[]>([]);

  const activeDepartmentIds = (user?.departments ?? [])
    .filter((dept) => dept.is_active && dept.user_is_active)
    .map((dept) => Number(dept.id));

  const handleFilesAdded = (files: File[]) => {
    const nextItems: QueuedUploadItem[] = files.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      status: "queued",
    }));
    setQueue((prev) => [...prev, ...nextItems]);
  };

  const handleRemoveItem = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setQueue([]);
  };

  const handleProgress = (
    index: number,
    progress: number,
    status: UploadFileStepStatus
  ) => {
    setQueue((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, progress, status } : item
      )
    );
  };

  const handleStartUpload = () => {
    if (queue.length === 0) return;

    uploadFiles(
      {
        folderId: Number(selectedFolder.id),
        files: queue.map((item) => item.file),
        onFileProgress: handleProgress,
      },
      {
        onSuccess: (res) => {
          toast.success(
            res.message || "تم رفع وأرشفة الملفات بنجاح"
          );
          navigate(ROUTES.DASHBOARD.ARCHIVE_FOLDER(selectedFolder.id), {
            replace: true,
          });
        },
        onError: (err: Error) => {
          toast.error(err.message || "تعذر رفع الملفات إلى الأرشيف");
        },
      }
    );
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Drop Zone (Figma 43:13307) */}
      <ArchiveUploadDropzone
        currentCount={queue.length}
        onFilesAdded={handleFilesAdded}
        disabled={isUploading}
      />

      {/* Bottom 2-Column Row (Figma 43:13317): Destination Card + Upload Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Destination Folder Tree Card (4 cols) */}
        <div className="lg:col-span-5 bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="text-right space-y-1">
            <h3 className="text-base font-extrabold text-foreground flex items-center gap-2">
              <FolderOpen className="size-4.5 text-[#cd9933]" />
              <span>وجهة الحفظ</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              اختر المجلد الذي ستُؤرشف فيه الملفات
            </p>
          </div>

          <FolderTreeSelector
            rootFolder={rootTree}
            selectedTargetId={selectedFolder.id}
            onSelectTarget={(target) => !isUploading && setSelectedFolder(target)}
            isSuperAdmin={Boolean(user?.isSuperAdmin)}
            activeDepartmentIds={activeDepartmentIds}
          />

          <div className="rounded-2xl border border-border/80 bg-surface-alt/50 p-3 flex items-start gap-2.5 text-right">
            <ShieldCheck className="size-4.5 text-primary shrink-0 mt-0.5" />
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              ستُحفظ الملفات داخل{" "}
              <span className="font-extrabold text-foreground">
                «{selectedFolder.name}»
              </span>{" "}
              وترث تلقائياً صلاحيات هذا المجلد.
            </p>
          </div>
        </div>

        {/* Upload Queue Card (7 cols) */}
        <div className="lg:col-span-7">
          <ArchiveUploadQueue
            items={queue}
            onRemoveItem={handleRemoveItem}
            onClearAll={handleClearAll}
            onStartUpload={handleStartUpload}
            canStart={queue.length > 0 && Boolean(selectedFolder)}
            isUploading={isUploading}
          />
        </div>
      </div>
    </div>
  );
}
