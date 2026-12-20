import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import type { ConfirmArchiveFileInput } from "@/types";
import { archiveApi } from "../api/archiveApi";
import { generateWebpThumbnailBlob } from "../utils/fileHelpers";

export type UploadFileStepStatus =
  | "queued"
  | "uploading"
  | "confirming"
  | "done"
  | "error";

export interface UploadFilesVariables {
  folderId: number;
  files: File[];
  onFileProgress?: (
    index: number,
    progress: number,
    status: UploadFileStepStatus
  ) => void;
}

export const useUploadArchiveFiles = () => {
  const queryClient = useQueryClient();
  const canUploadFiles = usePermission(ACTIONS.ARCHIVE_UPLOAD_FILES);

  return useMutation({
    mutationFn: async ({
      folderId,
      files,
      onFileProgress,
    }: UploadFilesVariables) => {
      if (!canUploadFiles) {
        throw new Error("ليس لديك صلاحية رفع ملفات إلى الأرشيف.");
      }

      // Step 1: Request pre-signed S3 PUT URLs from backend
      const presignRes = await archiveApi.presignFiles({
        folder_id: folderId,
        files: files.map((file) => ({
          original_name: file.name,
          mime_type: file.type || null,
          size: file.size,
        })),
      });

      const presignedItems = presignRes.data.files;
      const confirmedPayloads: ConfirmArchiveFileInput[] = [];

      // Step 2: Upload each file directly to AWS S3 with live progress
      for (let i = 0; i < files.length; i += 1) {
        const rawFile = files[i];
        const signed = presignedItems[i];
        if (!signed) continue;

        onFileProgress?.(i, 0, "uploading");
        try {
          await archiveApi.uploadToPresignedUrl(
            signed.upload_url,
            rawFile,
            signed.headers,
            (percent) => onFileProgress?.(i, percent, "uploading")
          );

          // Best-effort companion WebP thumbnail upload for images (never blocks original upload)
          let uploadedThumbnailKey: string | null = null;
          if (signed.thumbnail) {
            try {
              const thumbBlob = await generateWebpThumbnailBlob(rawFile);
              if (thumbBlob) {
                await archiveApi.uploadToPresignedUrl(
                  signed.thumbnail.upload_url,
                  thumbBlob,
                  signed.thumbnail.headers
                );
                uploadedThumbnailKey = signed.thumbnail.storage_key;
              }
            } catch {
              uploadedThumbnailKey = null;
            }
          }

          onFileProgress?.(i, 100, "confirming");
          confirmedPayloads.push({
            storage_key: signed.storage_key,
            thumbnail_key: uploadedThumbnailKey,
            original_name: rawFile.name,
            mime_type: rawFile.type || signed.mime_type || null,
            size: rawFile.size,
          });
        } catch {
          onFileProgress?.(i, 0, "error");
          throw new Error(
            `فشل رفع الملف «${rawFile.name}» إلى AWS S3. تحقق من إعدادات CORS أو الاتصال.`
          );
        }
      }

      // Step 3: Confirm uploads on backend so records are verified and saved in DB
      const confirmRes = await archiveApi.confirmFiles({
        folder_id: folderId,
        files: confirmedPayloads,
      });

      files.forEach((_, idx) => onFileProgress?.(idx, 100, "done"));
      return confirmRes;
    },
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      await queryClient.invalidateQueries({
        queryKey: ["archive", "folders"],
        refetchType: "all",
      });
    },
  });
};
