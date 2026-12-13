import { useState } from "react";
import {
  Ban,
  Building2,
  Calendar,
  Download,
  Eye,
  FileText,
  Folder,
  Link2,
  Loader2,
  Lock,
  Search,
  SquarePen,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type {
  SharedLink,
  SharedLinksFilterParams,
  ShareResourceType,
} from "@/types";
import { useResourceSharedLinks } from "../hooks/useResourceSharedLinks";
import { useRevokeSharedLink } from "../hooks/useRevokeSharedLink";
import { EditSharedLinkDialog } from "./EditSharedLinkDialog";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "active" | "expired" | "revoked";
type ResourceTypeFilter = "all" | ShareResourceType;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "active", label: "نشط" },
  { value: "expired", label: "منتهي" },
  { value: "revoked", label: "ملغي" },
];

const RESOURCE_TABS: { value: ResourceTypeFilter; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "file", label: "ملفات" },
  { value: "folder", label: "مجلدات" },
];

function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("ar-YE", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getStatusBadge(status: string) {
  if (status === "active") {
    return {
      label: "نشط",
      className:
        "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-900/50",
    };
  }
  if (status === "expired") {
    return {
      label: "منتهي",
      className:
        "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200/70 dark:border-amber-900/50",
    };
  }
  return {
    label: "ملغي",
    className:
      "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200/70 dark:border-rose-900/50",
  };
}

export function SharedLinksList() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [resourceFilter, setResourceFilter] =
    useState<ResourceTypeFilter>("all");
  const [page, setPage] = useState(1);
  const [editingLink, setEditingLink] = useState<SharedLink | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const canUpdate = usePermission(ACTIONS.SHARED_LINKS_UPDATE);
  const canRevoke = usePermission(ACTIONS.SHARED_LINKS_REVOKE);

  const queryParams: SharedLinksFilterParams = {
    page,
    per_page: 15,
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    ...(resourceFilter !== "all" ? { resource_type: resourceFilter } : {}),
  };

  const { data, isPending, isError, refetch } =
    useResourceSharedLinks(queryParams);
  const { mutate: revokeShare } = useRevokeSharedLink();

  const links = data?.data ?? [];
  const meta = data?.meta;

  const handleRevoke = (link: SharedLink) => {
    setRevokingId(link.id);
    revokeShare(link.id, {
      onSuccess: (res) => {
        toast.success(res.message || "تم إلغاء رابط المشاركة بنجاح");
        setRevokingId(null);
      },
      onError: (err: Error) => {
        toast.error(err.message || "تعذر إلغاء رابط المشاركة");
        setRevokingId(null);
      },
    });
  };

  return (
    <>
      <div
        className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs"
        dir="rtl"
      >
        {/* Filter Bar */}
        <div className="p-4 sm:p-6 border-b border-border/70 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="ابحث بالعنوان أو اسم الملف أو المجلد..."
                className="h-10 pl-4 pr-10 rounded-xl bg-surface-alt/40 border-border text-sm"
              />
              <Search className="size-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>

            <div className="flex items-center flex-wrap gap-2">
              {/* Status Filter */}
              <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt/70 border border-border">
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.value);
                      setPage(1);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                      statusFilter === tab.value
                        ? "bg-card text-primary shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Resource Type Filter */}
              <div className="inline-flex items-center p-1 rounded-xl bg-surface-alt/70 border border-border">
                {RESOURCE_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => {
                      setResourceFilter(tab.value);
                      setPage(1);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer",
                      resourceFilter === tab.value
                        ? "bg-card text-primary shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        {isPending ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="size-9 animate-spin text-primary" />
            <p className="text-xs sm:text-sm text-muted-foreground">
              جاري تحميل روابط المشاركة...
            </p>
          </div>
        ) : isError ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="text-sm font-bold text-rose-600">
              تعذر تحميل روابط المشاركة حالياً.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="rounded-xl font-bold text-xs cursor-pointer"
            >
              إعادة المحاولة
            </Button>
          </div>
        ) : links.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-2.5">
            <div className="size-14 mx-auto rounded-2xl bg-secondary flex items-center justify-center text-primary">
              <Link2 className="size-6" />
            </div>
            <h3 className="text-base font-extrabold text-foreground">
              لا توجد روابط مشاركة مطابقة
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
              يمكنك إنشاء رابط مشاركة لأي ملف أو مجلد من قائمة خياراته داخل
              الأرشيف الإلكتروني.
            </p>
          </div>
        ) : (
          <div className="p-4 sm:p-6 space-y-3">
            {links.map((link) => {
              const statusBadge = getStatusBadge(link.status);
              const isRevoked = link.status === "revoked";
              const isFolder = link.resource_type === "folder";

              return (
                <div
                  key={link.id}
                  className="rounded-2xl border border-border bg-card hover:border-primary/35 transition-all p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={cn(
                        "size-12 rounded-2xl border flex items-center justify-center shrink-0",
                        isFolder
                          ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200/70"
                          : "bg-secondary text-primary border-border"
                      )}
                    >
                      {isFolder ? (
                        <Folder className="size-5" />
                      ) : (
                        <FileText className="size-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5 text-right">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="text-sm sm:text-base font-extrabold text-foreground truncate">
                          {link.title || link.resource_name || "رابط مشاركة"}
                        </h3>

                        <span
                          className={cn(
                            "px-2.5 py-0.5 rounded-full border text-[11px] font-bold",
                            statusBadge.className
                          )}
                        >
                          {statusBadge.label}
                        </span>

                        {link.password_protected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                            <Lock className="size-3" />
                            <span>بكلمة مرور</span>
                          </span>
                        )}
                      </div>

                      {link.title && link.resource_name && (
                        <p className="text-xs font-bold text-muted-foreground truncate">
                          {isFolder ? "المجلد:" : "الملف:"} {link.resource_name}
                        </p>
                      )}

                      <div className="flex items-center flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground font-medium">
                        {link.department && (
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="size-3.5 text-[#cd9933]" />
                            <span>{link.department.name}</span>
                          </span>
                        )}

                        {link.creator && (
                          <span className="inline-flex items-center gap-1">
                            <UserIcon className="size-3.5 text-muted-foreground/70" />
                            <span>{link.creator.name}</span>
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3.5 text-muted-foreground/70" />
                          <span>
                            {link.allow_view ? "العرض متاح" : "العرض مغلق"} (
                            {link.access_count})
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Download className="size-3.5 text-muted-foreground/70" />
                          <span>
                            {link.allow_download
                              ? "التنزيل متاح"
                              : "التنزيل مغلق"}{" "}
                            ({link.download_count})
                          </span>
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3.5 text-[#cd9933]" />
                          <span>ينتهي: {formatDateTime(link.expires_at)}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {!isRevoked && (canUpdate || canRevoke) && (
                    <div className="flex items-center gap-2 shrink-0 justify-end">
                      {canUpdate && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingLink(link)}
                          className="h-9 px-3.5 rounded-xl border-border font-bold text-xs gap-1.5 cursor-pointer"
                        >
                          <SquarePen className="size-3.5" />
                          <span>تعديل</span>
                        </Button>
                      )}

                      {canRevoke && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={revokingId === link.id}
                          onClick={() => handleRevoke(link)}
                          className="h-9 px-3.5 rounded-xl border-rose-200 dark:border-rose-900/60 text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-bold text-xs gap-1.5 cursor-pointer"
                        >
                          {revokingId === link.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            <Ban className="size-3.5" />
                          )}
                          <span>إلغاء الرابط</span>
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Pagination */}
            {meta && meta.last_page > 1 && (
              <div className="pt-3 flex items-center justify-between border-t border-border/60 text-xs font-bold">
                <span className="text-muted-foreground">
                  صفحة {meta.current_page} من {meta.last_page} (الإجمالي:{" "}
                  {meta.total})
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 px-3 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    السابق
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= meta.last_page}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-8 px-3 rounded-lg text-xs font-bold cursor-pointer"
                  >
                    التالي
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <EditSharedLinkDialog
        link={editingLink}
        open={Boolean(editingLink)}
        onOpenChange={(open) => !open && setEditingLink(null)}
      />
    </>
  );
}
