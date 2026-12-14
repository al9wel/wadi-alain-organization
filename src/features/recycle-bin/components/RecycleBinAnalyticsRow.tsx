import type { RecycleBinStats, TrashedItem } from "@/types";

interface RecycleBinAnalyticsRowProps {
  stats?: RecycleBinStats;
  items: TrashedItem[];
}

export function RecycleBinAnalyticsRow({
  stats,
  items,
}: RecycleBinAnalyticsRowProps) {
  const foldersCount =
    stats?.deleted_folders_count ??
    items.filter((i) => i.item_type === "folder").length;
  const filesCount =
    stats?.deleted_files_count ??
    items.filter((i) => i.item_type === "file").length;
  const totalCount = stats?.total_deleted_count ?? foldersCount + filesCount;

  if (totalCount === 0) return null;

  const foldersPct = Math.round((foldersCount / totalCount) * 100);
  const filesPct = Math.max(0, 100 - foldersPct);

  // Real file type breakdown from returned trashed file items
  const trashedFiles = items.filter((item) => item.item_type === "file");
  const typeBuckets = [
    { label: "PDF", count: 0 },
    { label: "مستندات Word", count: 0 },
    { label: "جداول Excel", count: 0 },
    { label: "صور وأخرى", count: 0 },
  ];

  for (const file of trashedFiles) {
    const ext = (file.extension ?? "").toLowerCase();
    if (ext === "pdf") {
      typeBuckets[0].count += 1;
    } else if (ext === "doc" || ext === "docx") {
      typeBuckets[1].count += 1;
    } else if (ext === "xls" || ext === "xlsx" || ext === "csv") {
      typeBuckets[2].count += 1;
    } else {
      typeBuckets[3].count += 1;
    }
  }

  const maxTypeCount = Math.max(1, ...typeBuckets.map((b) => b.count));

  // Real department breakdown from returned trashed items
  const deptCounts = new Map<string, number>();
  for (const item of items) {
    const deptName =
      item.item_type === "folder"
        ? item.department?.name || "الأرشيف العام"
        : item.folder?.department?.name || "الأرشيف العام";
    deptCounts.set(deptName, (deptCounts.get(deptName) ?? 0) + 1);
  }

  const departmentRows = Array.from(deptCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const maxDeptCount = Math.max(1, ...departmentRows.map((d) => d.count));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" dir="rtl">
      {/* Right Card (RTL): Analysis — Distribution (Figma 52:15515) */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-0.5 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            تحليل المحذوفات
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            توزيع حسب النوع: ملفات ومجلدات
          </p>
        </div>

        {/* Segmented Progress Bar */}
        <div className="space-y-3">
          <div className="h-3 w-full rounded-full bg-surface-alt overflow-hidden flex gap-1">
            {filesCount > 0 && (
              <div
                style={{ width: `${filesPct}%` }}
                className="h-full bg-primary rounded-full transition-all"
              />
            )}
            {foldersCount > 0 && (
              <div
                style={{ width: `${foldersPct}%` }}
                className="h-full bg-[#cd9933] rounded-full transition-all"
              />
            )}
          </div>

          <div className="flex items-center justify-between text-xs font-bold">
            <div className="space-y-0.5 text-right">
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full bg-primary" />
                <span>ملفات</span>
              </div>
              <p className="text-sm font-extrabold text-foreground">
                {filesCount} ({filesPct}%)
              </p>
            </div>

            <div className="space-y-0.5 text-left">
              <div className="flex items-center justify-end gap-1.5 text-muted-foreground">
                <span className="size-2 rounded-full bg-[#cd9933]" />
                <span>مجلدات</span>
              </div>
              <p className="text-sm font-extrabold text-foreground">
                {foldersCount} ({foldersPct}%)
              </p>
            </div>
          </div>
        </div>

        {/* File Type Breakdown Bars (only when trashed files exist in current list) */}
        {trashedFiles.length > 0 && (
          <div className="pt-4 border-t border-border/70 space-y-3">
            {typeBuckets.map((bucket) => (
              <div key={bucket.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-foreground">{bucket.label}</span>
                  <span className="text-muted-foreground">
                    {bucket.count} ملف
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-alt overflow-hidden">
                  <div
                    style={{
                      width: `${Math.round((bucket.count / maxTypeCount) * 100)}%`,
                    }}
                    className="h-full rounded-full bg-primary/85 transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Left Card (RTL): Analysis — By Department (Figma 52:15481) */}
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
        <div className="space-y-0.5 text-right">
          <h3 className="text-base sm:text-lg font-extrabold text-foreground">
            المحذوفات حسب القسم
          </h3>
          <p className="text-xs font-bold text-muted-foreground">
            أكثر الأقسام حذفاً للعناصر
          </p>
        </div>

        {departmentRows.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-muted-foreground">
            لا توجد بيانات أقسام للعرض حالياً.
          </div>
        ) : (
          <div className="space-y-4">
            {departmentRows.map((dept) => (
              <div key={dept.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-foreground truncate">{dept.name}</span>
                  <span className="text-muted-foreground shrink-0">
                    {dept.count} {dept.count === 1 ? "عنصر" : "عناصر"}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-surface-alt overflow-hidden">
                  <div
                    style={{
                      width: `${Math.round((dept.count / maxDeptCount) * 100)}%`,
                    }}
                    className="h-full rounded-full bg-[#cd9933] transition-all"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
