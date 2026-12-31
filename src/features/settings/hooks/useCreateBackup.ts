import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ACTIONS } from "@/constants/permissions";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import type { CreateBackupPayload } from "@/types";
import { settingsApi } from "../api/settingsApi";
import { BACKUPS_QUERY_KEY } from "./useBackups";

export const useCreateBackup = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const hasPermission = usePermission(ACTIONS.BACKUPS_CREATE);

  return useMutation({
    mutationFn: (payload?: CreateBackupPayload) => {
      if (!user?.isSuperAdmin || !hasPermission) {
        return Promise.reject(
          new Error("ليس لديك صلاحية إنشاء نسخة احتياطية للنظام.")
        );
      }
      return settingsApi.createBackup(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BACKUPS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["home", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
