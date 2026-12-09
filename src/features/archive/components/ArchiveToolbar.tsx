import { LayoutGrid, List } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type ArchiveViewMode = "grid" | "list";
export type ArchiveSortBy = "name" | "newest";
export type ArchiveFolderScopeFilter = "all" | "departments" | "general";
export type ArchiveContentFilter = "all" | "folders" | "documents" | "images";

interface ArchiveToolbarProps {
  title: string;
  subtitle: string;
  viewMode: ArchiveViewMode;
  onViewModeChange: (mode: ArchiveViewMode) => void;
  sortBy: ArchiveSortBy;
  onSortByChange: (sort: ArchiveSortBy) => void;
  showScopeTabs?: boolean;
  scopeFilter?: ArchiveFolderScopeFilter;
  onScopeFilterChange?: (scope: ArchiveFolderScopeFilter) => void;
  showContentTabs?: boolean;
  contentFilter?: ArchiveContentFilter;
  onContentFilterChange?: (filter: ArchiveContentFilter) => void;
}

export function ArchiveToolbar({
  title,
  subtitle,
  viewMode,
  onViewModeChange,
  sortBy,
  onSortByChange,
  showScopeTabs = false,
  scopeFilter = "all",
  onScopeFilterChange,
  showContentTabs = false,
  contentFilter = "all",
  onContentFilterChange,
}: ArchiveToolbarProps) {
  const scopeTabs: Array<{ value: ArchiveFolderScopeFilter; label: string }> = [
    { value: "all", label: "الكل" },
    { value: "departments", label: "مجلدات الأقسام" },
    { value: "general", label: "مجلدات عامة" },
  ];

  const contentTabs: Array<{ value: ArchiveContentFilter; label: string }> = [
    { value: "all", label: "الكل" },
    { value: "folders", label: "مجلدات" },
    { value: "documents", label: "مستندات" },
    { value: "images", label: "صور" },
  ];

  return (
    <div
      className="px-4 sm:px-6 py-4 border-b border-border flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
      dir="rtl"
    >
      {/* Title + Optional Scope Tabs matching Figma (43:10884) */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
        <div className="text-right">
          <h2 className="text-base sm:text-lg font-extrabold text-foreground">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
        </div>

        {showScopeTabs && onScopeFilterChange && (
          <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt border border-border self-start">
            {scopeTabs.map((tab) => {
              const isActive = scopeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onScopeFilterChange(tab.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                    isActive
                      ? "bg-card text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {showContentTabs && onContentFilterChange && (
          <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt border border-border self-start">
            {contentTabs.map((tab) => {
              const isActive = contentFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onContentFilterChange(tab.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                    isActive
                      ? "bg-card text-primary shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Sort & View Switcher */}
      <div className="flex items-center gap-2.5 self-end lg:self-auto">
        <Select
          value={sortBy}
          onValueChange={(value) => onSortByChange(value as ArchiveSortBy)}
        >
          <SelectTrigger className="h-9 w-[150px] rounded-xl bg-card border-border text-xs font-bold">
            <SelectValue />
          </SelectTrigger>
          <SelectContent dir="rtl">
            <SelectItem value="name">ترتيب: حسب الاسم</SelectItem>
            <SelectItem value="newest">ترتيب: الأحدث</SelectItem>
          </SelectContent>
        </Select>

        <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt border border-border">
          <button
            type="button"
            onClick={() => onViewModeChange("grid")}
            title="عرض شبكة (Windows)"
            aria-label="عرض شبكة"
            className={cn(
              "size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
              viewMode === "grid"
                ? "bg-card text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <LayoutGrid className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("list")}
            title="عرض قائمة"
            aria-label="عرض قائمة"
            className={cn(
              "size-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer",
              viewMode === "list"
                ? "bg-card text-primary shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <List className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
