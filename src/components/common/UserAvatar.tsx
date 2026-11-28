import { useState } from "react";
import { useUserAvatar } from "@/features/users/hooks/attachment/useAttachments";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  userId?: number | string | null;
  name?: string | null;
  fallbackText?: string;
  showStatusDot?: boolean;
  className?: string;
  fallbackClassName?: string;
  imgClassName?: string;
}

export function UserAvatar({
  userId,
  name,
  fallbackText,
  showStatusDot = false,
  className,
  fallbackClassName,
  imgClassName,
}: UserAvatarProps) {
  const { avatarUrl, avatarKey } = useUserAvatar(userId);
  const [failedAvatarKey, setFailedAvatarKey] = useState<string | null>(null);

  const showImage = Boolean(avatarUrl && avatarKey !== failedAvatarKey);
  const initials = fallbackText || name?.trim()?.charAt(0) || "م";

  return (
    <div className="relative inline-flex shrink-0 select-none">
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-full border-2 border-card ring-2 ring-[#020066]/80 dark:ring-blue-400/75 shadow-xs bg-primary text-primary-foreground",
          className,
          showImage && "bg-surface-alt"
        )}
      >
        {showImage && avatarUrl ? (
          <img
            key={avatarKey}
            src={avatarUrl}
            alt={name || "الصورة الشخصية"}
            decoding="async"
            loading="eager"
            draggable={false}
            onError={() => setFailedAvatarKey(avatarKey)}
            className={cn(
              "w-full h-full object-cover object-top",
              imgClassName
            )}
          />
        ) : (
          <span className={cn("font-extrabold leading-none", fallbackClassName)}>
            {initials}
          </span>
        )}
      </div>

      {showStatusDot && (
        <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
      )}
    </div>
  );
}
