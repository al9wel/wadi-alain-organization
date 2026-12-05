import { useUiSettingsStore } from "@/app/store/ui-settings.store";

export interface UseUiSettingsReturn {
  showUserAttachments: boolean;
  setShowUserAttachments: (enabled: boolean) => void;
  toggleUserAttachments: () => void;
}

export function useUiSettings(): UseUiSettingsReturn {
  const showUserAttachments = useUiSettingsStore((state) => state.showUserAttachments);
  const setShowUserAttachments = useUiSettingsStore((state) => state.setShowUserAttachments);
  const toggleUserAttachments = useUiSettingsStore((state) => state.toggleUserAttachments);

  return {
    showUserAttachments,
    setShowUserAttachments,
    toggleUserAttachments,
  };
}
