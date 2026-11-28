import { useQuery } from "@tanstack/react-query";
import { attachmentApi } from "../../api/attachmentApi";

function normalizeArabicText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/ه/g, "ة")
    .replace(/[أإآ]/g, "ا");
}

export const useAttachments = () => {
  return useQuery({
    queryKey: ["user-attachments"],
    queryFn: () => attachmentApi.getAttachments({ per_page: 100 }),
  });
};

export const useUserAttachments = (
  userId: number | string | null,
  enabled = true
) => {
  return useQuery({
    queryKey: ["user-attachments", "user", userId],
    queryFn: () =>
      attachmentApi.getUserAttachments(userId as number | string, {
        per_page: 100,
      }),
    enabled: enabled && userId !== null && userId !== "",
  });
};

export const useUserAvatar = (userId?: number | string | null) => {
  const query = useUserAttachments(userId ?? null, Boolean(userId));
  const attachments = query.data?.data ?? [];

  const avatarAttachment = attachments.find((att) => {
    const normalized = normalizeArabicText(att.name || "");
    return (
      normalized.includes("صورة شخصية") ||
      normalized.includes("الصورة الشخصية") ||
      normalized === "صورة" ||
      normalized.includes("avatar") ||
      normalized.includes("profile")
    );
  });

  return {
    avatarUrl: avatarAttachment?.file_url ?? null,
    avatarKey: avatarAttachment
      ? `${avatarAttachment.id}-${avatarAttachment.updated_at ?? ""}`
      : null,
    isPending: query.isPending,
  };
};
