import { del, get } from "@vercel/blob";
import {
  PHOTO_MAX_BYTES,
  RECEIPT_MAX_BYTES,
  devicePhotoPathPattern,
  deviceReceiptPathPattern,
  deviceUploadKind,
  type DeviceFileKind,
} from "@/lib/device-file-paths";

export class DeviceFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DeviceFileError";
  }
}

function sniffedType(bytes: Uint8Array, kind: DeviceFileKind): string {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  if (
    kind === "receipt" &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46
  ) {
    return "application/pdf";
  }
  return "";
}

async function remove(pathname: string) {
  await del(pathname).catch(() => undefined);
}

/** Confirm a private upload is a real photo or receipt, then keep its pathname. */
export async function acceptDeviceFile(pathname: string, kind: DeviceFileKind): Promise<void> {
  const matches = kind === "photo" ? devicePhotoPathPattern.test(pathname) : deviceReceiptPathPattern.test(pathname);
  if (!matches || !deviceUploadKind(pathname)) throw new DeviceFileError("That file could not be stored.");

  const result = await get(pathname, { access: "private" }).catch(() => null);
  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new DeviceFileError("That file could not be stored.");
  }

  const max = kind === "photo" ? PHOTO_MAX_BYTES : RECEIPT_MAX_BYTES;
  if (result.blob.size > max) {
    await remove(pathname);
    throw new DeviceFileError(kind === "photo" ? "Each photo must be under 4 MB." : "The receipt must be under 8 MB.");
  }

  const reader = result.stream.getReader();
  const first = await reader.read();
  await reader.cancel().catch(() => undefined);
  const bytes = first.value ?? new Uint8Array();
  if (!sniffedType(bytes, kind)) {
    await remove(pathname);
    throw new DeviceFileError(
      kind === "photo" ? "Use a JPEG, PNG, or WebP photo." : "Use a JPEG, PNG, WebP, or PDF receipt.",
    );
  }
}

export async function loadDeviceFile(pathname: string): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const kind = deviceUploadKind(pathname);
  if (!kind) return null;
  const result = await get(pathname, { access: "private" }).catch(() => null);
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const max = kind === "photo" ? PHOTO_MAX_BYTES : RECEIPT_MAX_BYTES;
  if (result.blob.size > max) return null;
  const bytes = new Uint8Array(await new Response(result.stream).arrayBuffer());
  const contentType = sniffedType(bytes, kind);
  if (!contentType) return null;
  return { bytes, contentType };
}

export async function discardDeviceFiles(pathnames: string[]) {
  await Promise.all(pathnames.map((pathname) => remove(pathname)));
}
