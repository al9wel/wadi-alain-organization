import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SecuritySettingsState {
  passwordMinLength: number;
  setPasswordMinLength: (length: number) => void;
}

const DEFAULT_MIN_LENGTH = 8;

function clampMinLength(length: number): number {
  if (!Number.isFinite(length)) return DEFAULT_MIN_LENGTH;
  return Math.max(6, Math.min(32, Math.floor(length)));
}

export const useSecuritySettingsStore = create<SecuritySettingsState>()(
  persist(
    (set) => ({
      passwordMinLength: DEFAULT_MIN_LENGTH,
      setPasswordMinLength: (length) =>
        set({ passwordMinLength: clampMinLength(length) }),
    }),
    {
      name: "wadi-alain-security-settings",
    }
  )
);
