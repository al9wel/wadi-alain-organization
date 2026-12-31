// Backups are scheduled in Yemen time, so they are shown in it wherever the browser is
const dateFormatter = new Intl.DateTimeFormat("ar-YE-u-nu-latn", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Asia/Aden",
});

export const formatBackupDate = (isoDate: string): string =>
  dateFormatter.format(new Date(isoDate));

export const formatBackupSize = (bytes: number): string =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} كيلوبايت`
    : `${(bytes / 1024 / 1024).toFixed(1)} ميجابايت`;
