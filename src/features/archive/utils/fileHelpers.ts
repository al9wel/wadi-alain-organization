export type ArchiveFileKind =
  | "image"
  | "pdf"
  | "word"
  | "powerpoint"
  | "excel"
  | "other";

export function getArchiveFileKind(
  extension?: string | null,
  mimeType?: string | null
): ArchiveFileKind {
  const ext = (extension ?? "").toLowerCase();
  if (
    ["jpg", "jpeg", "png", "webp", "gif", "svg", "bmp"].includes(ext) ||
    mimeType?.startsWith("image/")
  ) {
    return "image";
  }
  if (ext === "pdf" || mimeType === "application/pdf") {
    return "pdf";
  }
  if (["doc", "docx"].includes(ext)) {
    return "word";
  }
  if (["ppt", "pptx"].includes(ext)) {
    return "powerpoint";
  }
  if (["xls", "xlsx", "csv"].includes(ext)) {
    return "excel";
  }
  return "other";
}

export function getArchiveFileTypeLabel(
  extension?: string | null,
  mimeType?: string | null
): string {
  const kind = getArchiveFileKind(extension, mimeType);
  const ext = (extension ?? "").toUpperCase();

  switch (kind) {
    case "image":
      return ext ? `صورة (${ext})` : "صورة";
    case "pdf":
      return "مستند PDF";
    case "word":
      return ext ? `مستند Word (${ext})` : "مستند Word";
    case "powerpoint":
      return ext ? `عرض تقديمي PowerPoint (${ext})` : "عرض تقديمي PowerPoint";
    case "excel":
      return ext ? `جدول بيانات Excel (${ext})` : "جدول بيانات Excel";
    default:
      return ext ? `ملف ${ext}` : "ملف مؤرشف";
  }
}

export function isInlinePreviewableKind(kind: ArchiveFileKind): boolean {
  return kind === "image" || kind === "pdf";
}

/**
 * Rewrites the origin of a backend-returned share_url using VITE_SHARE_BASE_URL
 * when configured, so links point to the actual public share portal host/port.
 */
export function resolvePublicShareUrl(rawUrl?: string | null): string {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed) return "";

  const configuredBase = (
    (import.meta.env.VITE_SHARE_BASE_URL as string | undefined) ?? ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (!configuredBase) return trimmed;

  try {
    const parsed = new URL(trimmed);
    return `${configuredBase}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return `${configuredBase}/${trimmed.replace(/^\/+/, "")}`;
  }
}

/**
 * Generates a lightweight WebP thumbnail Blob in the browser using native Canvas
 * so large camera images do not need to be downloaded and resized by the server.
 * Never throws: returns null if the browser or image format is unsupported.
 */
export async function generateWebpThumbnailBlob(
  file: File,
  maxDimension = 360,
  quality = 0.8
): Promise<Blob | null> {
  if (!file.type.startsWith("image/") || file.type === "image/svg+xml") {
    return null;
  }

  let objectUrl: string | null = null;
  try {
    const img = new Image();
    objectUrl = URL.createObjectURL(file);

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Image decode failed"));
      img.src = objectUrl as string;
    });

    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;
    if (srcWidth <= 0 || srcHeight <= 0) return null;

    const scale = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
    const width = Math.max(1, Math.round(srcWidth * scale));
    const height = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), "image/webp", quality);
    });

    if (!blob || blob.type !== "image/webp" || blob.size === 0) {
      return null;
    }

    return blob;
  } catch {
    return null;
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
