import { useSecuritySettingsStore } from "@/app/store/security-settings.store";

export interface UseSecuritySettingsReturn {
  passwordMinLength: number;
  setPasswordMinLength: (length: number) => void;
}

export function useSecuritySettings(): UseSecuritySettingsReturn {
  const passwordMinLength = useSecuritySettingsStore(
    (state) => state.passwordMinLength
  );
  const setPasswordMinLength = useSecuritySettingsStore(
    (state) => state.setPasswordMinLength
  );

  return {
    passwordMinLength,
    setPasswordMinLength,
  };
}
