export const PHOTO_MAX_BYTES = 4 * 1024 * 1024;
export const RECEIPT_MAX_BYTES = 8 * 1024 * 1024;

const fileName = "[A-Za-z0-9._-]{1,140}";
const folder = "[A-Za-z0-9-]{8,80}";

export const devicePhotoPathPattern = new RegExp(`^devices/${folder}/photos/${fileName}$`);
export const deviceReceiptPathPattern = new RegExp(`^devices/${folder}/receipt/${fileName}$`);

export type DeviceFileKind = "photo" | "receipt";

export type StoredDeviceFile = {
  name: string;
  path: string;
};

export function deviceUploadKind(pathname: string): DeviceFileKind | null {
  const parts = pathname.split("/");
  if (parts.some((part) => part === "" || part === "." || part === "..")) return null;
  if (devicePhotoPathPattern.test(pathname)) return "photo";
  if (deviceReceiptPathPattern.test(pathname)) return "receipt";
  return null;
}

export function deviceFileHref(pathname: string): string {
  return `/media/device-file/${pathname.split("/").map(encodeURIComponent).join("/")}`;
}

export function storedDeviceFiles(value: unknown): StoredDeviceFile[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as { name?: unknown; path?: unknown };
    if (typeof record.path !== "string" || deviceUploadKind(record.path) !== "photo") return [];
    const name = typeof record.name === "string" && record.name.trim() ? record.name.trim() : "Photo";
    return [{ name, path: record.path }];
  });
}
