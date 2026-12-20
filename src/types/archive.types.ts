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
  path?: string;
  folder_path?: string;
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
  path?: string;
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

export interface ArchiveFileFilterParams {
  folder_id?: number;
  department_id?: number;
  status?: "pending" | "uploading" | "uploaded" | "failed";
  extension?: string;
  search?: string;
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

export interface UpdateArchiveFilePayload {
  original_name: string;
}

export interface MoveArchiveFilesPayload {
  file_ids: number[];
  target_folder_id: number | null;
}

export interface MoveArchiveFilesResponseData {
  moved_count: number;
  files: ArchiveFile[];
}

export interface DeleteArchiveFilesPayload {
  file_ids: number[];
}

export interface DeleteArchiveFilesResponseData {
  deleted_count: number;
  file_ids: number[];
}

export interface DeleteArchiveFoldersPayload {
  folder_ids: number[];
  confirm?: boolean;
}

export interface DeleteArchiveFoldersResponseData {
  deleted_folders_count: number;
  deleted_subfolders_count: number;
  deleted_files_count: number;
  folder_ids: number[];
}

export interface FolderHasContentsErrorData {
  code: "FOLDER_HAS_CONTENTS";
  requires_confirmation: boolean;
  folders_count: number;
  subfolders_count: number;
  files_count: number;
}

export type ShareResourceType = "folder" | "file";

export type SharedLinkStatus = "active" | "expired" | "revoked" | string;

export interface SharedLinkActor {
  id: number;
  name: string;
}

/**
 * Shared link model aligned 1:1 with Laravel SharedLinkResource.
 */
export interface SharedLink {
  id: string;
  title: string | null;
  resource_type: ShareResourceType;
  resource_id: number;
  resource_name: string | null;
  status: SharedLinkStatus;
  allow_view: boolean;
  allow_download: boolean;
  password_protected: boolean;
  share_url?: string;
  department_id: number | null;
  department?: ArchiveFolderDepartment | null;
  creator?: SharedLinkActor | null;
  revoker?: SharedLinkActor | null;
  access_count: number;
  download_count: number;
  last_accessed_at?: string | null;
  expires_at?: string | null;
  revoked_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CreateSharedLinkPayload {
  resource_type: ShareResourceType;
  resource_id: number;
  title?: string | null;
  duration_hours?: number | null;
  allow_view?: boolean;
  allow_download?: boolean;
  password?: string | null;
}

export interface UpdateSharedLinkPayload {
  title?: string | null;
  duration_hours?: number;
  allow_view?: boolean;
  allow_download?: boolean;
  password?: string | null;
}

export interface SharedLinksFilterParams {
  resource_type?: ShareResourceType;
  resource_id?: number;
  status?: "active" | "expired" | "revoked";
  search?: string;
  page?: number;
  per_page?: number;
}
