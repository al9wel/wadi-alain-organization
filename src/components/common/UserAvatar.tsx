import { useState } from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  src?: string | null;
  name?: string | null;
  fallbackText?: string;
  showStatusDot?: boolean;
  className?: string;
  fallbackClassName?: string;
  imgClassName?: string;
}

function getDefaultInitials(name?: string | null): string {
  if (!name || !name.trim()) return "م";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].charAt(0);
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
}

export function UserAvatar({
  src,
  name,
  fallbackText,
  showStatusDot = false,
  className,
  fallbackClassName,
  imgClassName,
}: UserAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalizedSrc = src && src.trim() !== "" ? src : null;
  const showImage = Boolean(normalizedSrc && normalizedSrc !== failedSrc);
  const initials = fallbackText || getDefaultInitials(name);

  return (
    <div className="relative inline-flex shrink-0 select-none">
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-full border-2 border-card ring-2 ring-[#020066]/80 dark:ring-[#f2be1a]/70 shadow-xs bg-primary text-primary-foreground",
          className,
          showImage && "bg-surface-alt"
        )}
      >
        {showImage && normalizedSrc ? (
          <img
            key={normalizedSrc}
            src={normalizedSrc}
            alt={name || "الصورة الشخصية"}
            decoding="async"
            loading="eager"
            draggable={false}
            onError={() => setFailedSrc(normalizedSrc)}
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
