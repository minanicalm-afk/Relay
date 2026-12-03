import { upload } from "@vercel/blob/client";
import { PHOTO_MAX_BYTES, RECEIPT_MAX_BYTES, deviceUploadKind, type StoredDeviceFile } from "@/lib/device-file-paths";

function safeName(name: string, fallback: string) {
  const cleaned = name.replace(/[^\w.]+/g, "-").replace(/^\.+/, "").slice(0, 60);
  return cleaned || fallback;
}

function storedPath(pathname: string) {
  const path = pathname.replace(/^\/+/, "");
  if (!deviceUploadKind(path)) throw new Error("Could not upload the files. Check your connection and try again.");
  return path;
}

function contentTypeFor(file: File, kind: "photo" | "receipt") {
  const named = file.name.toLowerCase();
  if (file.type === "image/jpeg" || named.endsWith(".jpg") || named.endsWith(".jpeg")) return "image/jpeg";
  if (file.type === "image/png" || named.endsWith(".png")) return "image/png";
  if (file.type === "image/webp" || named.endsWith(".webp")) return "image/webp";
  if (kind === "receipt" && (file.type === "application/pdf" || named.endsWith(".pdf"))) return "application/pdf";
  throw new Error(kind === "photo" ? "Use a JPEG, PNG, or WebP photo." : "Use a JPEG, PNG, WebP, or PDF receipt.");
}

export async function uploadSellFiles(photos: File[], receipt: File): Promise<{
  photos: StoredDeviceFile[];
  receipt: StoredDeviceFile;
}> {
  if (photos.length === 0) throw new Error("Add at least one photo of your device.");
  if (photos.length > 5) throw new Error("Add up to 5 photos.");
  for (const file of photos) {
    if (file.size > PHOTO_MAX_BYTES) throw new Error("Each photo must be under 4 MB.");
    contentTypeFor(file, "photo");
  }
  if (receipt.size > RECEIPT_MAX_BYTES) throw new Error("The receipt must be under 8 MB.");
  contentTypeFor(receipt, "receipt");

  const folder = crypto.randomUUID();
  try {
    const uploadedPhotos: StoredDeviceFile[] = [];
    for (const [index, file] of photos.slice(0, 5).entries()) {
      const blob = await upload(`devices/${folder}/photos/${safeName(file.name, `photo-${index + 1}.jpg`)}`, file, {
        access: "private",
        handleUploadUrl: "/api/device-files",
        contentType: contentTypeFor(file, "photo"),
        multipart: false,
      });
      uploadedPhotos.push({ name: file.name.slice(0, 200), path: storedPath(blob.pathname) });
    }
    const receiptBlob = await upload(`devices/${folder}/receipt/${safeName(receipt.name, "receipt")}`, receipt, {
      access: "private",
      handleUploadUrl: "/api/device-files",
      contentType: contentTypeFor(receipt, "receipt"),
      multipart: false,
    });
    return {
      photos: uploadedPhotos,
      receipt: { name: receipt.name.slice(0, 200), path: storedPath(receiptBlob.pathname) },
    };
  } catch (error) {
    if (error instanceof Error && /Use a JPEG|under \d MB|Add /.test(error.message)) throw error;
    throw new Error("Could not upload the files. Check your connection and try again.");
  }
}
