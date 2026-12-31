import { useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "../api/settingsApi";

export const useDownloadBackup = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      const file = await settingsApi.downloadBackup(name);
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Some browsers read the file only after the click handler returns
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activity-logs"] });
    },
  });
};
