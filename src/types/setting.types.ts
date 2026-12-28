/**
 * System settings payload aligned 1:1 with Laravel SystemSettingsResource
 * and UpdateSystemSettingsRequest.
 */
export interface SystemSettings {
  password_min_length: number;
  login_max_attempts: number;
  login_lockout_minutes: number;
  backup_schedule_time?: string;
}

export interface UpdateSystemSettingsPayload {
  password_min_length?: number;
  login_max_attempts?: number;
  login_lockout_minutes?: number;
  backup_schedule_time?: string;
}

export interface CreateBackupPayload {
  confirm?: boolean;
}

export interface RestoreBackupPayload {
  confirm: true;
}

export interface BackupActionResponseData {
  status: string;
  disk: string;
  queue: string;
}
