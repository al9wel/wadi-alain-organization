import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UiSettingsState {
  /**
   * Controls visibility and route access for the User Attachments tab (/dashboard/users/attachments).
   * Persisted locally until the backend Settings feature is implemented.
   */
  showUserAttachments: boolean;
  setShowUserAttachments: (enabled: boolean) => void;
  toggleUserAttachments: () => void;
}

export const useUiSettingsStore = create<UiSettingsState>()(
  persist(
    (set) => ({
      showUserAttachments: true,
      setShowUserAttachments: (enabled) => set({ showUserAttachments: enabled }),
      toggleUserAttachments: () =>
        set((state) => ({ showUserAttachments: !state.showUserAttachments })),
    }),
    {
      name: "wadi-alain-ui-settings",
    }
  )
);
