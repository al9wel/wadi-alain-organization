import { useRef, useState } from "react";
import { CloudUpload, FolderOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_FILES = 20;
const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB (matches backend ArchiveFileUploadValidation)
const BLOCKED_EXTENSIONS = new Set([
  "php",
  "phtml",
  "phar",
  "php3",
  "php4",
  "php5",
  "exe",
  "bat",
  "cmd",
  "com",
  "msi",
  "sh",
]);

interface ArchiveUploadDropzoneProps {
  currentCount: number;
  onFilesAdded: (files: File[]) => void;
  disabled?: boolean;
}

export function ArchiveUploadDropzone({
  currentCount,
  onFilesAdded,
  disabled = false,
}: ArchiveUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndAdd = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || disabled) return;

    const incoming = Array.from(fileList);
    const remainingSlots = MAX_FILES - currentCount;

    if (remainingSlots <= 0) {
      toast.error(`لا يمكن رفع أكثر من ${MAX_FILES} ملفاً في الطلب الواحد.`);
      return;
    }

    const accepted: File[] = [];
    for (const file of incoming) {
      if (accepted.length >= remainingSlots) {
        toast.warning(`تم قبول أول ${remainingSlots} ملف فقط (الحد الأقصى ${MAX_FILES} ملفاً).`);
        break;
      }

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
      if (ext && BLOCKED_EXTENSIONS.has(ext)) {
        toast.error(`الملف «${file.name}» غير مسموح به لأسباب أمنية.`);
        continue;
      }

      if (file.size <= 0) {
        toast.error(`الملف «${file.name}» فارغ ولا يمكن رفعه.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(`حجم الملف «${file.name}» يتجاوز الحد الأقصى (50 MB).`);
        continue;
      }

      accepted.push(file);
    }

    if (accepted.length > 0) {
      onFilesAdded(accepted);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndAdd(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "rounded-3xl border-2 border-dashed bg-card p-8 sm:p-10 text-center transition-all space-y-5",
        isDragging
          ? "border-primary bg-primary/[0.04]"
          : "border-border hover:border-primary/40",
        disabled && "opacity-60 pointer-events-none"
      )}
      dir="rtl"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        disabled={disabled}
        onChange={(e) => {
          validateAndAdd(e.target.files);
          e.target.value = "";
        }}
        className="hidden"
      />

      <div className="size-20 rounded-full bg-secondary/80 border border-border flex items-center justify-center text-primary mx-auto">
        <CloudUpload className="size-9" />
      </div>

      <div className="space-y-1.5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
          اسحب الملفات وأفلتها هنا
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          أو اخترها من جهازك لتُرفع مباشرة إلى Amazon S3 بأمان
        </p>
      </div>

      <div className="flex items-center justify-center gap-3 max-w-[200px] mx-auto text-xs font-bold text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>أو</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        className="h-12 px-7 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-sm gap-2 shadow-xs cursor-pointer"
      >
        <FolderOpen className="size-4" />
        <span>استعراض الملفات من الجهاز</span>
      </Button>

      <p className="text-[11px] sm:text-xs text-muted-foreground font-medium">
        PDF · DOCX · XLSX · PPTX · PNG · JPG — حتى {MAX_FILES} ملفاً وبحد أقصى 50 MB للملف الواحد
      </p>
    </div>
  );
}
