import type { PaginatedResponse, PaginationMeta } from "./api.types";

export interface ArchiveBreadcrumbItem {
  id: number;
  name: string;
}

export interface ArchiveFolderDepartment {
  id: number;
  name: string;
  is_active: boolean;
}

export interface ArchiveFolderCreator {
  id: number;
  name: string;
}

export interface ArchiveFileFolderRef {
  id: number;
  name: string;
  department_id: number | null;
  parent_id: number | null;
}

export interface ArchiveFileUploader {
  id: number;
  name: string;
}

/**
 * File model aligned 1:1 with Laravel FileResource.
 */
export interface ArchiveFile {
  id: number;
  original_name: string;
  extension: string | null;
  mime_type: string | null;
  size_bytes: number;
  size_human: string;
  status: "pending" | "uploading" | "uploaded" | "failed" | string;
  status_label: string;
  bucket?: string | null;
  storage_key: string;
  thumbnail_key?: string | null;
  folder_id: number;
  folder?: ArchiveFileFolderRef | null;
  uploader?: ArchiveFileUploader | null;
  thumbnail_url?: string | null;
  view_url?: string | null;
  download_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PresignArchiveFileInput {
  original_name: string;
  mime_type?: string | null;
  size?: number | null;
}

export interface PresignArchiveUploadsPayload {
  folder_id: number;
  files: PresignArchiveFileInput[];
}

export interface PresignedArchiveThumbnailItem {
  storage_key: string;
  upload_url: string;
  method: string;
  headers: Record<string, string>;
  expires_in_seconds: number;
  expires_at: string;
}

export interface PresignedArchiveFileItem {
  original_name: string;
  extension: string | null;
  mime_type: string | null;
  bucket: string;
  storage_key: string;
  upload_url: string;
  method: string;
  headers: Record<string, string>;
  expires_in_seconds: number;
  expires_at: string;
  thumbnail?: PresignedArchiveThumbnailItem | null;
}

export interface PresignArchiveUploadsResponseData {
  folder_id: number;
  s3_folder_path: string;
  bucket: string;
  files: PresignedArchiveFileItem[];
}

export interface ConfirmArchiveFileInput {
  storage_key: string;
  thumbnail_key?: string | null;
  original_name: string;
  mime_type?: string | null;
  size?: number | null;
}

export interface ConfirmArchiveUploadsPayload {
  folder_id: number;
  files: ConfirmArchiveFileInput[];
}

export interface ConfirmArchiveUploadsResponseData {
  uploaded_count: number;
  files: ArchiveFile[];
}

/**
 * Folder model aligned 1:1 with Laravel FolderResource.
 */
export interface ArchiveFolder {
  id: number;
  name: string;
  parent_id: number | null;
  department_id: number | null;
  s3_path?: string;
  department?: ArchiveFolderDepartment | null;
  creator?: ArchiveFolderCreator | null;
  children_count?: number;
  files_count?: number;
  breadcrumbs?: ArchiveBreadcrumbItem[];
  children?: ArchiveFolder[];
  files?: ArchiveFile[];
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ArchiveRootFolderMeta {
  id: number;
  name: string;
}

export interface ArchiveFoldersPaginatedResponse
  extends PaginatedResponse<ArchiveFolder> {
  meta: PaginationMeta & {
    root_folder?: ArchiveRootFolderMeta;
  };
}

export interface ArchiveFolderFilterParams {
  parent_id?: number | "";
  department_id?: number;
  search?: string;
  all_levels?: boolean;
  page?: number;
  per_page?: number;
}

export interface CreateArchiveFolderPayload {
  name: string;
  parent_id?: number | null;
  department_id?: number | null;
}

export interface UpdateArchiveFolderPayload {
  name: string;
}

export interface MoveArchiveFolderPayload {
  target_parent_id: number | null;
}

/**
 * Frontend-only representation of a department folder the current user
 * cannot access (either not assigned to the department or membership/department is inactive).
 */
export interface LockedDepartmentFolder {
  departmentId: number;
  name: string;
  reason: string;
}
