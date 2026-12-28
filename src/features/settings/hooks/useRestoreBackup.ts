import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { RestoreBackupPayload } from "@/types";
import { settingsApi } from "../api/settingsApi";

export const useRestoreBackup = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const hasPermission = usePermission(ACTIONS.BACKUPS_RESTORE);

  return useMutation({
    mutationFn: (payload: RestoreBackupPayload) => {
      if (!user?.isSuperAdmin || !hasPermission) {
        return Promise.reject(
          new Error("ليس لديك صلاحية استعادة النسخة الاحتياطية.")
        );
      }
      return settingsApi.restoreBackup(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
