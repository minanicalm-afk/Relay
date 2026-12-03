import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { isCrossSiteRequest } from "@/lib/authorize-admin";
import { deviceUploadKind } from "@/lib/device-file-paths";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (await isCrossSiteRequest()) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "File storage is not configured." }, { status: 500 });
  }

  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body || (body.type !== "blob.generate-client-token" && body.type !== "blob.upload-completed")) {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  if (body.type === "blob.generate-client-token") {
    const allowed = await rateLimit(`device-file:${clientIp(request)}`, 30, 60 * 60 * 1000);
    if (!allowed) return NextResponse.json(tooMany(), { status: 429 });
  }

  try {
    const json = await handleUpload({
      request,
      body,
      onBeforeGenerateToken: async (pathname) => {
        const kind = deviceUploadKind(pathname);
        if (!kind) throw new Error("Invalid upload path.");
        return {
          allowedContentTypes:
            kind === "photo"
              ? ["image/jpeg", "image/png", "image/webp"]
              : ["image/jpeg", "image/png", "image/webp", "application/pdf"],
          maximumSizeInBytes: kind === "photo" ? 4 * 1024 * 1024 : 8 * 1024 * 1024,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    console.error("Device file upload failed", error instanceof Error ? error.message : "error");
    return NextResponse.json({ error: "Could not start the upload." }, { status: 400 });
  }
}
