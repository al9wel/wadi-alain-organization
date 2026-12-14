import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RecycleBinStats, TrashedItem } from "@/types";
import { RecycleBinActions } from "./RecycleBinActions";
import { TrashedFolderInlineContents } from "./TrashedFolderInlineContents";
import { cn } from "@/lib/utils";

interface DataTableProps<TData extends TrashedItem, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  stats?: RecycleBinStats;
}

export function DataTable<TData extends TrashedItem, TValue>({
  columns,
  data,
  stats,
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [expandedFolderIds, setExpandedFolderIds] = React.useState<number[]>(
    []
  );

  const toggleFolderExpand = (folderId: number) => {
    setExpandedFolderIds((prev) =>
      prev.includes(folderId)
        ? prev.filter((id) => id !== folderId)
        : [...prev, folderId]
    );
  };

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnFilters,
    },
    initialState: {
      pagination: {
        pageSize: 10,
      },
    },
  });

  const typeFilter =
    (table.getColumn("item_type")?.getFilterValue() as string) ?? "all";
  const totalCount = stats?.total_deleted_count ?? data.length;
  const foldersCount =
    stats?.deleted_folders_count ??
    data.filter((item) => item.item_type === "folder").length;
  const filesCount =
    stats?.deleted_files_count ??
    data.filter((item) => item.item_type === "file").length;

  const totalFiltered = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;

  return (
    <div
      className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs"
      dir="rtl"
    >
      {/* Toolbar: Type Tabs + Search */}
      <div className="p-4 sm:px-6 pt-5 pb-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#f3f3f6] dark:bg-muted/50 rounded-xl shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => table.getColumn("item_type")?.setFilterValue(undefined)}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer",
              typeFilter === "all"
                ? "bg-card text-primary font-extrabold shadow-xs"
                : "text-muted-foreground hover:text-foreground font-semibold"
            )}
          >
            الكل ({totalCount})
          </button>
          <button
            type="button"
            onClick={() => table.getColumn("item_type")?.setFilterValue("folder")}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer",
              typeFilter === "folder"
                ? "bg-card text-primary font-extrabold shadow-xs"
                : "text-muted-foreground hover:text-foreground font-semibold"
            )}
          >
            المجلدات ({foldersCount})
          </button>
          <button
            type="button"
            onClick={() => table.getColumn("item_type")?.setFilterValue("file")}
            className={cn(
              "px-4 py-1.5 rounded-lg text-xs transition-all cursor-pointer",
              typeFilter === "file"
                ? "bg-card text-primary font-extrabold shadow-xs"
                : "text-muted-foreground hover:text-foreground font-semibold"
            )}
          >
            الملفات ({filesCount})
          </button>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="ابحث بالاسم أو المسار الأصلي..."
            value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn("name")?.setFilterValue(event.target.value)
            }
            className="h-10 pr-10 pl-4 text-xs rounded-xl bg-card border-border shadow-none"
          />
        </div>
      </div>

      {/* Card Rows List (with Figma-aligned inline expandable folder contents) */}
      <div className="px-4 sm:px-6 pb-5 pt-1 space-y-3">
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => {
            const item = row.original;
            const isFolder = item.item_type === "folder";
            const isExpanded = isFolder && expandedFolderIds.includes(item.id);
            const nameCell = row
              .getVisibleCells()
              .find((c) => c.column.id === "name");

            return (
              <div
                key={`${item.item_type}-${item.id}`}
                className={cn(
                  "rounded-3xl border overflow-hidden transition-all duration-200",
                  isExpanded
                    ? "border-[1.5px] border-[#cd9933] bg-[#f8f7f2] dark:bg-card shadow-xs"
                    : "border-border bg-card hover:border-[#c8c5ba] dark:hover:border-border hover:shadow-xs"
                )}
              >
                <div className="px-4 py-4 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {nameCell &&
                    flexRender(
                      nameCell.column.columnDef.cell,
                      nameCell.getContext()
                    )}
                  <RecycleBinActions
                    item={item}
                    isExpanded={isExpanded}
                    onToggleExpand={
                      isFolder ? () => toggleFolderExpand(item.id) : undefined
                    }
                  />
                </div>

                {isExpanded && <TrashedFolderInlineContents folder={item} />}
              </div>
            );
          })
        ) : (
          <div className="py-16 px-6 flex flex-col items-center justify-center text-center space-y-3">
            <div className="size-14 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground">
              <Trash2 className="size-7 stroke-[1.5]" />
            </div>
            <p className="text-sm font-bold text-muted-foreground">
              سلة المحذوفات فارغة حالياً
            </p>
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {totalFiltered > 0 && (
        <div className="px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground border-t border-border/60">
          <div>
            عرض{" "}
            <span className="font-bold text-foreground">
              {pageIndex * pageSize + 1}
            </span>{" "}
            –{" "}
            <span className="font-bold text-foreground">
              {Math.min((pageIndex + 1) * pageSize, totalFiltered)}
            </span>{" "}
            من <span className="font-bold text-foreground">{totalFiltered}</span>{" "}
            عنصر
          </div>

          {table.getPageCount() > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground ml-2">
                صفحة {pageIndex + 1} من {table.getPageCount()}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="hidden h-8 w-8 lg:flex rounded-lg cursor-pointer"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg cursor-pointer"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-lg cursor-pointer"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="hidden h-8 w-8 lg:flex rounded-lg cursor-pointer"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
