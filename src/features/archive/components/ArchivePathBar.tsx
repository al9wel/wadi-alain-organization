import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FolderOpen, Home } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import type { ArchiveBreadcrumbItem } from "@/types";

interface ArchivePathBarProps {
  breadcrumbs: ArchiveBreadcrumbItem[];
  parentUrl?: string | null;
}

export function ArchivePathBar({
  breadcrumbs,
  parentUrl,
}: ArchivePathBarProps) {
  const shouldCollapse = breadcrumbs.length > 3;
  const firstCrumb = shouldCollapse ? breadcrumbs[0] : null;
  const middleCrumbs = shouldCollapse ? breadcrumbs.slice(1, -2) : [];
  const trailingCrumbs = shouldCollapse ? breadcrumbs.slice(-2) : breadcrumbs;

  return (
    <div
      className="px-4 sm:px-6 py-3.5 border-b border-border bg-surface-alt/40 flex items-center gap-3"
      dir="rtl"
    >
      {/* Windows Explorer-style Back / Up Button */}
      {parentUrl ? (
        <Button
          asChild
          variant="outline"
          size="icon"
          title="الرجوع للمجلد الأعلى"
          className="size-10 rounded-xl border-border bg-card hover:bg-secondary text-foreground shrink-0 cursor-pointer"
        >
          <Link to={parentUrl} aria-label="الرجوع للمجلد الأعلى">
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled
          title="أنت في المستوى الأعلى"
          className="size-10 rounded-xl border-border bg-card text-muted-foreground shrink-0"
        >
          <ArrowRight className="size-4" />
        </Button>
      )}

      {/* Shadcn Breadcrumb Path Field matching Figma (43:13833) */}
      <div className="flex-1 min-w-0 rounded-2xl border border-border bg-card px-3.5 py-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap whitespace-nowrap">
            <BreadcrumbItem>
              {breadcrumbs.length === 0 ? (
                <BreadcrumbPage className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-secondary/70 text-primary text-xs sm:text-sm">
                  <Home className="size-3.5 shrink-0" />
                  <span>الأرشيف</span>
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink asChild>
                  <Link
                    to={ROUTES.DASHBOARD.ARCHIVE}
                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-secondary/60 text-xs sm:text-sm font-bold text-muted-foreground hover:text-primary"
                  >
                    <Home className="size-3.5 shrink-0" />
                    <span>الأرشيف</span>
                  </Link>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>

            {shouldCollapse && firstCrumb && (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link
                      to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(firstCrumb.id)}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-secondary/60 text-xs sm:text-sm font-bold text-muted-foreground hover:text-primary"
                    >
                      <FolderOpen className="size-3.5 text-[#cd9933] shrink-0" />
                      <span>{firstCrumb.name}</span>
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>

                {middleCrumbs.length > 0 && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="flex items-center rounded-lg hover:bg-secondary/60 px-1 py-0.5 cursor-pointer">
                          <BreadcrumbEllipsis className="size-6" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          {middleCrumbs.map((crumb) => (
                            <DropdownMenuItem key={crumb.id} asChild>
                              <Link
                                to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(crumb.id)}
                                className="gap-2 text-xs font-bold"
                              >
                                <FolderOpen className="size-3.5 text-[#cd9933]" />
                                <span>{crumb.name}</span>
                              </Link>
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </BreadcrumbItem>
                  </>
                )}
              </>
            )}

            {trailingCrumbs.map((crumb, index) => {
              const isLast = index === trailingCrumbs.length - 1;
              return (
                <Fragment key={crumb.id}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {isLast ? (
                      <BreadcrumbPage className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary/80 text-primary text-xs sm:text-sm font-extrabold">
                        <FolderOpen className="size-3.5 text-[#cd9933] shrink-0" />
                        <span>{crumb.name}</span>
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink asChild>
                        <Link
                          to={ROUTES.DASHBOARD.ARCHIVE_FOLDER(crumb.id)}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-secondary/60 text-xs sm:text-sm font-bold text-muted-foreground hover:text-primary"
                        >
                          <FolderOpen className="size-3.5 text-[#cd9933] shrink-0" />
                          <span>{crumb.name}</span>
                        </Link>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </Fragment>
              );
            })}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
    </div>
  );
}
