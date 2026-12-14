import type {
  ArchiveBreadcrumbItem,
  ArchiveFile,
  ArchiveFolderDepartment,
} from "./archive.types";

export interface RecycleBinActor {
  id: number;
  name: string;
}

export interface TrashedFolderItem {
  item_type: "folder";
  id: number;
  name: string;
  parent_id: number | null;
  department_id: number | null;
  original_path?: string;
  s3_path?: string;
  breadcrumbs?: ArchiveBreadcrumbItem[];
  department?: ArchiveFolderDepartment | null;
  creator?: RecycleBinActor | null;
  deleted_by?: RecycleBinActor | null;
  deleted_with_parent: boolean;
  trashed_children_count?: number;
  trashed_files_count?: number;
  children?: TrashedFolderItem[];
  files?: TrashedFileItem[];
  deleted_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface TrashedFileItem extends Omit<ArchiveFile, "folder"> {
  item_type: "file";
  original_path?: string;
  breadcrumbs?: ArchiveBreadcrumbItem[];
  folder?: {
    id: number;
    name: string;
    department_id: number | null;
    parent_id: number | null;
    is_deleted: boolean;
    department?: ArchiveFolderDepartment | null;
  } | null;
  deleted_by?: RecycleBinActor | null;
  deleted_with_parent: boolean;
  deleted_at?: string | null;
}

export type TrashedItem = TrashedFolderItem | TrashedFileItem;

export interface RecycleBinStats {
  deleted_folders_count: number;
  deleted_files_count: number;
  total_deleted_count: number;
  reclaimable_size_bytes: number;
  reclaimable_size_human: string;
}

export interface RecycleBinFilterParams {
  type?: "all" | "folders" | "files";
  department_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

export type RestoreConflictStrategy = "fail" | "rename";

export interface RestoreFoldersPayload {
  folder_ids: number[];
  include_contents?: boolean;
  on_conflict?: RestoreConflictStrategy;
}

export interface RestoreFilesPayload {
  file_ids: number[];
  on_conflict?: RestoreConflictStrategy;
}

export interface ForceDeleteFoldersPayload {
  folder_ids: number[];
}

export interface ForceDeleteFilesPayload {
  file_ids: number[];
}

export interface ForceDeleteFoldersResponseData {
  deleted_folders_count: number;
  deleted_files_count: number;
  freed_size_bytes?: number;
}

export interface ForceDeleteFilesResponseData {
  deleted_count: number;
  file_ids: number[];
  freed_size_bytes?: number;
}

export interface EmptyRecycleBinResponseData {
  deleted_folders_count: number;
  deleted_files_count: number;
  freed_size_bytes?: number;
}
