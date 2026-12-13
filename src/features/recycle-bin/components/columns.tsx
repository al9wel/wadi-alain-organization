import type { ColumnDef } from "@tanstack/react-table";
import {
  Building2,
  Calendar,
  FileText,
  Folder,
  FolderOpen,
  User as UserIcon,
} from "lucide-react";
import type { TrashedItem } from "@/types";
import { RecycleBinActions } from "./RecycleBinActions";
import { cn } from "@/lib/utils";

function formatDeletedAt(dateStr?: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("ar-YE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const columns: ColumnDef<TrashedItem>[] = [
  {
    id: "name",
    accessorFn: (row) =>
      row.item_type === "folder" ? row.name : row.original_name,
    header: "العنصر المحذوف",
    filterFn: (row, _columnId, filterValue) => {
      const search = String(filterValue ?? "")
        .trim()
        .toLowerCase();
      if (!search) return true;
      const item = row.original;
      const name =
        item.item_type === "folder" ? item.name : item.original_name;
      const path = item.original_path ?? "";
      return (
        name.toLowerCase().includes(search) ||
        path.toLowerCase().includes(search)
      );
    },
    cell: ({ row }) => {
      const item = row.original;
      const isFolder = item.item_type === "folder";
      const title = isFolder ? item.name : item.original_name;
      const departmentName = isFolder
        ? item.department?.name
        : item.folder?.department?.name;

      return (
        <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
          <div
            className={cn(
              "size-14 rounded-2xl border flex flex-col items-center justify-center gap-0.5 shrink-0",
              isFolder
                ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/70 dark:border-amber-900/50"
                : "bg-secondary text-primary border-border"
            )}
          >
            {isFolder ? (
              <Folder className="size-6" />
            ) : (
              <>
                <FileText className="size-5" />
                {item.extension && (
                  <span className="text-[9px] font-black uppercase">
                    {item.extension.slice(0, 4)}
                  </span>
                )}
              </>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5 text-right">
            <div className="flex items-center flex-wrap gap-2">
              <h3
                className="text-sm sm:text-base font-extrabold text-foreground truncate"
                title={title}
              >
                {title}
              </h3>

              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full border text-[11px] font-bold",
                  isFolder
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70"
                    : "bg-surface-alt text-muted-foreground border-border"
                )}
              >
                {isFolder ? "مجلد" : item.size_human}
              </span>

              {isFolder &&
                ((item.trashed_children_count ?? 0) > 0 ||
                  (item.trashed_files_count ?? 0) > 0) && (
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-alt border border-border text-[11px] font-bold text-muted-foreground">
                    {item.trashed_children_count ?? 0} مجلد ·{" "}
                    {item.trashed_files_count ?? 0} ملف
                  </span>
                )}
            </div>

            {item.original_path && (
              <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5 truncate">
                <FolderOpen className="size-3.5 text-[#cd9933] shrink-0" />
                <span className="truncate">{item.original_path}</span>
              </p>
            )}

            <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
              {departmentName && (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-3.5 text-[#cd9933]" />
                  <span>{departmentName}</span>
                </span>
              )}

              {item.deleted_by && (
                <span className="inline-flex items-center gap-1.5">
                  <UserIcon className="size-3.5 text-muted-foreground/70" />
                  <span>حُذف بواسطة {item.deleted_by.name}</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5 text-[#cd9933]" />
                <span>{formatDeletedAt(item.deleted_at)}</span>
              </span>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    id: "item_type",
    accessorKey: "item_type",
    filterFn: (row, _columnId, filterValue) => {
      if (!filterValue || filterValue === "all") return true;
      return row.original.item_type === filterValue;
    },
  },
  {
    id: "actions",
    header: "الإجراءات",
    cell: ({ row }) => <RecycleBinActions item={row.original} />,
  },
];
