import { Link } from "react-router-dom";
import {
  AtSign,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  Clock,
  KeyRound,
  Loader2,
  Mail,
  Phone,
  // SquarePen,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { ACTIONS } from "@/constants/permissions";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import ErrorState from "@/app/pages/ErrorState";
import { UserAvatar } from "@/components/common/UserAvatar";
import { useProfile } from "../hooks/useProfile";
import { cn } from "@/lib/utils";

function getDottedInitials(name?: string): string {
  if (!name || !name.trim()) return "م";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0);
  return `${parts[0].charAt(0)}.${parts[1].charAt(0)}`;
}

export const ProfilePage = () => {
  const { user: sessionUser } = useAuth();
  const canEditProfile = usePermission(ACTIONS.USERS_UPDATE);
  const { data, isPending, isError, refetch } = useProfile();

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (isPending || !data?.data) {
    return (
      <div className="flex flex-col h-[340px] items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-muted-foreground animate-pulse text-sm">
          جاري جلب بيانات الملف الشخصي...
        </p>
      </div>
    );
  }

  const profile = data.data;
  const departments = profile.departments ?? [];
  const primaryRole = profile.roles?.[0];
  const roleLabel =
    primaryRole?.label?.trim() ||
    primaryRole?.name?.trim() ||
    sessionUser?.roleLabel ||
    "بدون دور وظيفي";
  const phoneDisplay = profile.phone || profile.user_name;

  return (
    <div className="space-y-6 max-w-7xl mx-auto" dir="rtl">
      {/* Page Header matching Figma (1:3895) */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-1">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <Link
              to={ROUTES.DASHBOARD.ROOT}
              className="hover:text-primary transition-colors"
            >
              الحساب
            </Link>
            <ChevronLeft className="size-3 text-muted-foreground/60" />
            <span className="text-[#8f6b24] dark:text-[#e6cc99]">
              الملف الشخصي
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
            الملف الشخصي
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            إدارة بياناتك الشخصية وصورتك ومعلومات التواصل المرتبطة بحسابك
          </p>
        </div>

        <Button
          asChild
          className="h-11 px-5 rounded-2xl bg-primary hover:bg-primary-hover text-primary-foreground font-bold text-xs sm:text-sm shadow-xs flex items-center gap-2 shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Link to={ROUTES.DASHBOARD.PROFILE_EDIT}>
            {canEditProfile ? (
              <>
                {/* <SquarePen className="size-4" /> */}
                <span>تعديل الملف الشخصي</span>
              </>
            ) : (
              <>
                <KeyRound className="size-4" />
                <span>تغيير كلمة المرور</span>
              </>
            )}
          </Link>
        </Button>
      </div>

      {/* Figma Identity Card */}
      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-xs">
        {/* Top Navy Cover Banner with Gold Bottom Accent */}
        <div className="relative h-[120px] bg-[#020066] dark:bg-[#19191d] overflow-hidden">
          <div className="pointer-events-none absolute -top-10 -left-10 size-[200px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -top-24 -left-16 size-[320px] rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -top-40 -left-24 size-[460px] rounded-full border border-white/10" />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#cd9933] dark:bg-[#f2be1a]" />
        </div>

        {/* Overlapping Avatar + Identity Details */}
        <div className="relative px-6 sm:px-8 pb-6">
          {/* Avatar overlapping the cover */}
          <div className="relative -mt-12 mb-4 inline-flex">
            <UserAvatar
              src={profile.image}
              name={profile.name}
              fallbackText={getDottedInitials(profile.name)}
              className="size-24 sm:size-28 rounded-full border-4 border-card ring-2 ring-[#020066]/85 dark:ring-[#f2be1a]/75 shadow-md bg-[#020066] dark:bg-[#26262b]"
              fallbackClassName="text-2xl sm:text-3xl font-extrabold text-[#cd9933] dark:text-[#f2be1a]"
            />
            {canEditProfile && (
              <Link
                to={ROUTES.DASHBOARD.PROFILE_EDIT}
                title="تغيير الصورة الشخصية"
                aria-label="تغيير الصورة الشخصية"
                className="absolute bottom-1 left-0 size-8 rounded-full bg-[#cd9933] hover:bg-[#b88628] border-2 border-card flex items-center justify-center text-white shadow-xs transition-colors cursor-pointer"
              >
                <Camera className="size-4" />
              </Link>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            {/* Name, Departments & Role */}
            <div className="space-y-2.5 text-right">
              <div className="flex items-center flex-wrap gap-2.5">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                  {profile.name}
                </h2>
                {profile.is_active && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--feedback-success-bg)] text-[var(--feedback-success-fg)] px-2.5 py-0.5 text-[11px] font-bold">
                    <CheckCircle2 className="size-3" />
                    نشط
                  </span>
                )}
              </div>

              <div className="flex items-center flex-wrap gap-2 text-sm">
                <span className="inline-flex items-center rounded-full bg-[var(--brand-secondary-subtle)] text-[var(--text-accent)] px-3 py-1 text-xs font-bold">
                  {roleLabel}
                </span>

                {departments.length > 0 ? (
                  departments.map((dept) => {
                    const isDeptMembershipActive = dept.is_active && dept.user_is_active;
                    return (
                      <span
                        key={dept.id}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                          isDeptMembershipActive
                            ? "bg-[#f2f2f7] dark:bg-[#2a2a30] text-[#020066] dark:text-white"
                            : "bg-muted/60 text-muted-foreground"
                        )}
                      >
                        <Building2 className="size-3.5 shrink-0" />
                        <span>{dept.name}</span>
                        {!isDeptMembershipActive && (
                          <span className="text-[10px] opacity-80">(موقوف)</span>
                        )}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-muted-foreground font-medium flex items-center gap-1.5 text-xs">
                    <Building2 className="size-4 text-[#cd9933]" />
                    بدون قسم محدد
                  </span>
                )}
              </div>
            </div>

            {/* Contact Chips (Username, Phone & Email) matching Figma */}
            <div className="flex flex-wrap items-center gap-2.5">
              {profile.user_name && (
                <div className="inline-flex items-center gap-2 rounded-full bg-surface-alt border border-border px-3.5 py-2 text-xs font-bold text-foreground">
                  <AtSign className="size-3.5 text-[#cd9933] shrink-0" />
                  <span className="font-mono" dir="ltr">
                    {profile.user_name}
                  </span>
                </div>
              )}

              {profile.email && (
                <div className="inline-flex items-center gap-2 rounded-full bg-surface-alt border border-border px-3.5 py-2 text-xs font-bold text-foreground">
                  <Mail className="size-3.5 text-[#cd9933] shrink-0" />
                  <span dir="ltr">{profile.email}</span>
                </div>
              )}

              <div className="inline-flex items-center gap-2 rounded-full bg-surface-alt border border-border px-3.5 py-2 text-xs font-bold text-foreground">
                <Phone className="size-3.5 text-[#cd9933] shrink-0" />
                <span className="font-mono" dir="ltr">
                  {phoneDisplay}
                </span>
              </div>
            </div>
          </div>

          {/* Subtle Metadata Strip */}
          <div className="mt-5 pt-4 border-t border-border/70 flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-[#cd9933]" />
              <span>تاريخ الانضمام:</span>
              <span className="font-bold text-foreground">
                {profile.created_at
                  ? new Date(profile.created_at).toLocaleDateString("ar-YE", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                  : "—"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock className="size-3.5 text-[#cd9933]" />
              <span>آخر تسجيل دخول:</span>
              <span className="font-bold text-foreground">
                {profile.last_login_at
                  ? new Date(profile.last_login_at).toLocaleDateString("ar-YE", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                  : "الجلسة الحالية"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Assigned Departments Card (pure profile info, no user-attachments) */}
      <div className="bg-card border border-border rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
              <Building2 className="size-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-foreground">
                الأقسام المنتمي إليها
              </h3>
              <p className="text-xs text-muted-foreground">
                الأقسام الإدارية المرتبطة بحسابك وحالة عضويتك داخل كل قسم
              </p>
            </div>
          </div>
          <span className="inline-flex items-center rounded-full bg-surface-alt border border-border px-3 py-1 text-xs font-bold text-foreground">
            {departments.length} {departments.length === 1 ? "قسم" : "أقسام"}
          </span>
        </div>

        {departments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface-alt/40 p-6 text-center text-xs text-muted-foreground font-medium">
            حسابك غير مرتبط بأي قسم إداري حالياً.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {departments.map((dept) => {
              const isMembershipActive = dept.is_active && dept.user_is_active;
              return (
                <div
                  key={dept.id}
                  className="rounded-2xl border border-border bg-surface-alt/40 p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-xl bg-card border border-border flex items-center justify-center text-primary shrink-0">
                      <Building2 className="size-4" />
                    </div>
                    <div className="min-w-0 text-right">
                      <p className="text-sm font-extrabold text-foreground truncate">
                        {dept.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {!dept.is_active
                          ? "القسم موقوف حالياً"
                          : dept.user_is_active
                            ? "عضوية نشطة في القسم"
                            : "العضوية موقوفة في هذا القسم"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0",
                      isMembershipActive
                        ? "bg-[#e8f5ee] dark:bg-emerald-950/40 text-[#1b7a4b] dark:text-emerald-400"
                        : "bg-[#fcebea] dark:bg-red-950/40 text-[#c23b2b] dark:text-red-400"
                    )}
                  >
                    {isMembershipActive ? "نشط" : "موقوف"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
