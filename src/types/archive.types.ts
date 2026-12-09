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
