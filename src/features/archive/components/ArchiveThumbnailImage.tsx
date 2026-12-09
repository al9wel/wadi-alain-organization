import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ArchiveThumbnailImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallback: ReactNode;
}

/**
 * Lazy-loaded thumbnail tile backed by IntersectionObserver + native lazy decoding.
 * Images outside the viewport trigger zero network requests until scrolled near.
 */
export function ArchiveThumbnailImage({
  src,
  alt,
  className,
  fallback,
}: ArchiveThumbnailImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || !src) return;

    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [src]);

  if (!src || failedSrc === src) {
    return <>{fallback}</>;
  }

  const isLoaded = loadedSrc === src;

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative overflow-hidden border border-border bg-surface-alt shrink-0",
        className
      )}
    >
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-muted/70" />
      )}
      {isVisible && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={cn(
            "size-full object-cover transition-opacity duration-200",
            isLoaded ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}
