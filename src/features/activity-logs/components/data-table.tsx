import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  ChevronsRight,
  ChevronsLeft,
  FolderSearch,
  Loader2,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  ActivityLog,
  ActivityLogEventOption,
  ActivityLogPaginationMeta,
} from "@/types";

const DEFAULT_EVENT_OPTIONS: ActivityLogEventOption[] = [
  { value: "created", label: "إنشاء" },
  { value: "updated", label: "تحديث" },
  { value: "deleted", label: "حذف" },
  { value: "activated", label: "تفعيل" },
  { value: "deactivated", label: "إيقاف" },
  { value: "restored", label: "استعادة" },
  { value: "archived", label: "أرشفة" },
  { value: "logged_in", label: "تسجيل دخول" },
  { value: "logged_out", label: "تسجيل خروج" },
  { value: "password_changed", label: "تغيير كلمة المرور" },
  { value: "login_locked", label: "إقفال تسجيل الدخول" },
];

interface DataTableProps<TData extends ActivityLog, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  events?: ActivityLogEventOption[];
  meta?: ActivityLogPaginationMeta;
  page: number;
  onPageChange: (page: number) => void;
  isFetching?: boolean;
}

export function DataTable<TData extends ActivityLog, TValue>({
  columns,
  data,
  events,
  meta,
  page,
  onPageChange,
  isFetching = false,
}: DataTableProps<TData, TValue>) {
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [globalFilter, setGlobalFilter] = React.useState("");

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue: string) => {
      const search = filterValue.trim().toLowerCase();
      if (!search) return true;

      const userName = (row.original.causer?.name || "النظام").toLowerCase();
      return userName.includes(search);
    },
    manualPagination: true,
    pageCount: meta?.last_page ?? 1,
    state: {
      columnFilters,
      globalFilter,
    },
  });

  const eventOptions =
    events && events.length > 0 ? events : DEFAULT_EVENT_OPTIONS;
  const activeEventFilter =
    (table.getColumn("event")?.getFilterValue() as string) ?? "all";
  const total = meta?.total ?? data.length;
  const lastPage = Math.max(1, meta?.last_page ?? 1);
  const perPage = meta?.per_page ?? 10;
  const fromItem = meta?.from ?? (total > 0 ? (page - 1) * perPage + 1 : 0);
  const toItem = meta?.to ?? Math.min(page * perPage, total);

  return (
    <section
      className="bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-xs space-y-4"
      dir="rtl"
    >
      {/* Card Header: Titles (Right) + Search & Event Filter (Left) */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
              آخر العمليات
            </h2>
            {isFetching && (
              <Loader2 className="size-4 animate-spin text-primary" />
            )}
          </div>
          <p className="text-xs font-bold text-muted-foreground">
            أحدث ما تم تسجيله على النظام
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Client-side Event Filter (نوع العملية) */}
          <Select
            dir="rtl"
            value={activeEventFilter}
            onValueChange={(val) =>
              table
                .getColumn("event")
                ?.setFilterValue(val === "all" ? undefined : val)
            }
          >
            <SelectTrigger className="h-10 sm:w-[175px] rounded-xl bg-card border-border px-3.5 text-xs font-bold gap-2">
              <div className="flex items-center gap-2 truncate">
                <Filter className="size-3.5 text-muted-foreground shrink-0" />
                <SelectValue placeholder="نوع العملية" />
              </div>
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem value="all">نوع العملية (الكل)</SelectItem>
              {eventOptions.map((option) => (
                <SelectItem key={option.value} value={option.label}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Client-side Search Input */}
          <div className="relative w-full sm:w-[260px]">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              placeholder="البحث باسم الفاعل..."
              value={globalFilter}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="h-10 pr-10 pl-3 text-xs rounded-xl bg-surface-alt border-border shadow-none"
            />
          </div>
        </div>
      </div>

      {/* Activity Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-surface-alt hover:bg-surface-alt border-none"
              >
                {headerGroup.headers.map((header, idx) => (
                  <TableHead
                    key={header.id}
                    className={`h-11 px-4 text-right text-xs font-bold text-muted-foreground ${
                      idx === 0 ? "rounded-r-xl" : ""
                    } ${
                      idx === headerGroup.headers.length - 1
                        ? "rounded-l-xl w-12"
                        : ""
                    }`}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="border-b border-border/80 hover:bg-secondary/50 transition-colors"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className="py-3.5 px-4 text-right align-middle"
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="py-16 text-center"
                >
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="size-14 rounded-2xl bg-muted/40 flex items-center justify-center text-muted-foreground">
                      <FolderSearch className="size-7 stroke-[1.5]" />
                    </div>
                    <p className="text-sm font-bold text-muted-foreground">
                      لا توجد بيانات تطابق بحثك...
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Always-visible Server Pagination Footer */}
      {total > 0 && (
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <div>
            عرض <span className="font-bold text-foreground">{fromItem}</span> –{" "}
            <span className="font-bold text-foreground">{toItem}</span> من{" "}
            <span className="font-bold text-foreground">{total}</span> عملية
          </div>

          <div className="flex items-center gap-2">
            <span className="font-bold text-foreground ml-2">
              صفحة {page} من {lastPage}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 lg:flex rounded-lg cursor-pointer"
              onClick={() => onPageChange(1)}
              disabled={page <= 1 || isFetching}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg cursor-pointer"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1 || isFetching}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg cursor-pointer"
              onClick={() => onPageChange(Math.min(lastPage, page + 1))}
              disabled={page >= lastPage || isFetching}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 lg:flex rounded-lg cursor-pointer"
              onClick={() => onPageChange(lastPage)}
              disabled={page >= lastPage || isFetching}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
