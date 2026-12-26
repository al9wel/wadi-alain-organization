import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Folder, Loader2, Lock, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/routes";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils";
import { useSearchArchive } from "../hooks/useSearchArchive";

interface ArchiveSearchInputProps {
  variant?: "default" | "banner";
  placeholder?: string;
  className?: string;
}

export function ArchiveSearchInput({
  variant = "default",
  placeholder = "ابحث عن مجلد أو ملف في الأرشيف...",
  className,
}: ArchiveSearchInputProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debouncedSearch = useDebounce(search, 250);

  const { data, isPending, isError, isFetching } =
    useSearchArchive(debouncedSearch);

  const trimmed = search.trim();
  const isWaitingDebounce = trimmed !== "" && trimmed !== debouncedSearch.trim();
  const isLoading = isWaitingDebounce || (trimmed !== "" && (isPending || isFetching));

  const folders = data?.folders ?? [];
  const files = data?.files ?? [];
  const hasResults = folders.length > 0 || files.length > 0;

  const handleSelectFolder = (folderId: number) => {
    setSearch("");
    setIsOpen(false);
    navigate(ROUTES.DASHBOARD.ARCHIVE_FOLDER(folderId));
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isBanner = variant === "banner";

  return (
    <div ref={searchRef} className={cn("relative w-full", className)} dir="rtl">
      <Search
        className={cn(
          "size-4 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none",
          isBanner
            ? "text-white/70 dark:text-[#141416]/70"
            : "text-muted-foreground"
        )}
      />

      <Input
        type="text"
        value={search}
        placeholder={placeholder}
        onChange={(e) => {
          setSearch(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        className={cn(
          "h-11 pr-11 pl-10 rounded-2xl text-xs sm:text-sm",
          isBanner
            ? "bg-white/12 border-white/20 text-white placeholder:text-white/65 focus-visible:ring-[#f5c62c]/60 dark:bg-[#141416]/12 dark:border-[#141416]/20 dark:text-[#141416] dark:placeholder:text-[#141416]/65 dark:focus-visible:ring-[#141416]/40"
            : "bg-surface-alt border-border text-foreground placeholder:text-muted-foreground"
        )}
      />

      {search !== "" && (
        <button
          type="button"
          onClick={() => {
            setSearch("");
            setIsOpen(false);
          }}
          aria-label="مسح البحث"
          className={cn(
            "absolute left-3.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 transition-colors cursor-pointer",
            isBanner
              ? "text-white/70 hover:text-white dark:text-[#141416]/70 dark:hover:text-[#141416]"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <X className="size-4" />
        </button>
      )}

      {isOpen && trimmed !== "" && (
        <div className="absolute top-full mt-2 right-0 left-0 bg-card text-foreground border border-border rounded-2xl shadow-xl max-h-96 overflow-y-auto z-50">
          {isLoading && (
            <div className="flex items-center justify-center gap-2 p-5 text-xs sm:text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              <span>جاري البحث في الأرشيف...</span>
            </div>
          )}

          {!isLoading && isError && (
            <div className="p-4 text-xs sm:text-sm text-destructive text-center">
              تعذر إتمام البحث، حاول مرة أخرى
            </div>
          )}

          {!isLoading && !isError && !hasResults && (
            <div className="p-5 text-xs sm:text-sm text-muted-foreground text-center">
              لا توجد مجلدات أو ملفات مطابقة
            </div>
          )}

          {!isLoading && !isError && hasResults && (
            <div className="divide-y divide-border/70">
              {folders.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[11px] font-bold text-muted-foreground bg-surface-alt/70">
                    المجلدات ({folders.length})
                  </div>
                  {folders.map((folder) => {
                    const isDeptInactive =
                      folder.department_id !== null &&
                      folder.department?.is_active === false;

                    return (
                      <button
                        key={`folder-${folder.id}`}
                        type="button"
                        onClick={() => {
                          if (isDeptInactive) {
                            toast.error(
                              `قسم «${folder.name}» موقوف حالياً ولا يمكن الوصول إلى مجلده.`
                            );
                            return;
                          }
                          handleSelectFolder(folder.id);
                        }}
                        className={cn(
                          "w-full text-right px-4 py-3 transition-colors border-b border-border/50 last:border-b-0 flex items-center gap-3",
                          isDeptInactive
                            ? "opacity-70 hover:bg-muted/40 cursor-not-allowed"
                            : "hover:bg-secondary/60 cursor-pointer"
                        )}
                      >
                        <div
                          className={cn(
                            "size-9 rounded-xl flex items-center justify-center shrink-0",
                            isDeptInactive
                              ? "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400"
                              : "bg-amber-500/12 text-amber-600 dark:text-amber-400"
                          )}
                        >
                          {isDeptInactive ? (
                            <Lock className="size-4" />
                          ) : (
                            <Folder className="size-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                              {folder.name}
                            </p>
                            {isDeptInactive && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 text-[10px] font-bold shrink-0">
                                قسم موقوف
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {folder.path || folder.department?.name || "مجلد عام"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {files.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[11px] font-bold text-muted-foreground bg-surface-alt/70">
                    الملفات ({files.length})
                  </div>
                  {files.map((file) => (
                    <button
                      key={`file-${file.id}`}
                      type="button"
                      onClick={() => handleSelectFolder(file.folder_id)}
                      className="w-full text-right px-4 py-3 hover:bg-secondary/60 transition-colors border-b border-border/50 last:border-b-0 flex items-center gap-3 cursor-pointer"
                    >
                      <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <FileText className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-bold text-foreground truncate">
                          {file.original_name}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {file.folder_path || file.folder?.name || "الأرشيف"}
                          {file.size_human ? ` • ${file.size_human}` : ""}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
