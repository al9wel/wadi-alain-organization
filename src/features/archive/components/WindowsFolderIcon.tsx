import { useId } from "react";
import { Building2, Globe, HardDrive, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export type WindowsFolderVariant =
  | "root"
  | "department"
  | "general"
  | "subfolder"
  | "locked";

interface WindowsFolderIconProps {
  variant?: WindowsFolderVariant;
  hasContents?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "size-7",
  md: "size-12",
  lg: "size-16",
} as const;

/**
 * Windows 11 Explorer-style layered golden folder icon with subtle semantic badge overlays.
 */
export function WindowsFolderIcon({
  variant = "subfolder",
  hasContents = false,
  size = "md",
  className,
}: WindowsFolderIconProps) {
  const uid = useId();
  const backGradId = `${uid}-back`;
  const frontGradId = `${uid}-front`;
  const isLocked = variant === "locked";

  return (
    <div
      className={cn(
        "relative inline-flex items-center justify-center shrink-0 select-none",
        SIZE_CLASSES[size],
        className
      )}
    >
      <svg
        viewBox="0 0 64 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "size-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.12)]",
          isLocked && "opacity-65 saturate-50"
        )}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={backGradId}
            x1="4"
            y1="4"
            x2="58"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLocked ? "#B8B5AC" : "#E69F00"} />
            <stop offset="100%" stopColor={isLocked ? "#8E8B82" : "#C98200"} />
          </linearGradient>
          <linearGradient
            id={frontGradId}
            x1="4"
            y1="14"
            x2="60"
            y2="52"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={isLocked ? "#DFDDD6" : "#FFE074"} />
            <stop offset="55%" stopColor={isLocked ? "#C9C6BE" : "#FFC83D"} />
            <stop offset="100%" stopColor={isLocked ? "#B2AFA6" : "#F3AE15"} />
          </linearGradient>
        </defs>

        {/* Back folder shell with Windows 11 top tab */}
        <path
          d="M4 11C4 7.68629 6.68629 5 10 5H23.2C24.95 5 26.6 5.82 27.66 7.21L30.2 10.5H54C57.3137 10.5 60 13.1863 60 16.5V45C60 48.3137 57.3137 51 54 51H10C6.68629 51 4 48.3137 4 45V11Z"
          fill={`url(#${backGradId})`}
        />

        {/* Subtle inner white paper peek when folder has items */}
        {hasContents && !isLocked && (
          <rect
            x="10"
            y="12.5"
            width="44"
            height="14"
            rx="3"
            fill="#FFFDF7"
            fillOpacity="0.92"
          />
        )}

        {/* Front folder pocket */}
        <path
          d="M4 19.5C4 16.7386 6.23858 14.5 9 14.5H24.6C26.15 14.5 27.63 15.18 28.65 16.36L30.4 18.4C31.12 19.23 32.16 19.7 33.25 19.7H55C57.7614 19.7 60 21.9386 60 24.7V45.5C60 48.5376 57.5376 51 54.5 51H9.5C6.46243 51 4 48.5376 4 45.5V19.5Z"
          fill={`url(#${frontGradId})`}
        />

        {/* Top specular highlight on front pocket */}
        <path
          d="M9 15.2H24.5C25.8 15.2 27.05 15.78 27.9 16.76L29.65 18.8C30.5 19.78 31.74 20.35 33.05 20.35H55C57.1 20.35 58.9 21.8 59.35 23.8"
          stroke="#FFF7D6"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Bottom shadow rim */}
        <path
          d="M6 47.5C6.8 49.4 8.6 50.6 10.7 50.6H53.3C55.4 50.6 57.2 49.4 58 47.5"
          stroke="#B57500"
          strokeOpacity={isLocked ? "0.2" : "0.35"}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Semantic corner badge (only for md/lg sizes) */}
      {size !== "sm" && variant === "root" && (
        <span className="absolute -bottom-0.5 -left-0.5 size-6 rounded-full bg-primary text-primary-foreground border-2 border-card flex items-center justify-center shadow-xs">
          <HardDrive className="size-3" />
        </span>
      )}

      {size !== "sm" && variant === "department" && (
        <span className="absolute -bottom-0.5 -left-0.5 size-6 rounded-full bg-[#020066] dark:bg-[#f2be1a] text-white dark:text-[#19191d] border-2 border-card flex items-center justify-center shadow-xs">
          <Building2 className="size-3" />
        </span>
      )}

      {size !== "sm" && variant === "general" && (
        <span className="absolute -bottom-0.5 -left-0.5 size-6 rounded-full bg-emerald-600 text-white border-2 border-card flex items-center justify-center shadow-xs">
          <Globe className="size-3" />
        </span>
      )}

      {size !== "sm" && variant === "locked" && (
        <span className="absolute -bottom-0.5 -left-0.5 size-6 rounded-full bg-rose-600 text-white border-2 border-card flex items-center justify-center shadow-xs">
          <Lock className="size-3" />
        </span>
      )}
    </div>
  );
}
