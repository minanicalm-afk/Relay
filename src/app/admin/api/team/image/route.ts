import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { teamPhotoPath } from "@/lib/team-photo";

function imageType(bytes: Uint8Array) {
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
  return "";
}

export async function POST(request: Request) {
  const session = await authorizeAdmin("team:write");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Image storage is not configured." }, { status: 500 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("image");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  }
  const contentType = imageType(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  if (!contentType) {
    return NextResponse.json({ error: "Use a JPEG, PNG, or WebP image." }, { status: 400 });
  }
  if (file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Image must be under 4 MB." }, { status: 400 });
  }

  const safeName = file.name.replace(/[^\w.]+/g, "-").replace(/^\.+/, "") || "profile";

  try {
    const blob = await put(`team/${Date.now()}-${safeName}`, file, {
      access: "private",
      addRandomSuffix: true,
      contentType,
    });
    return NextResponse.json({ url: teamPhotoPath(blob.pathname) });
  } catch (error) {
    console.error("Team image upload failed", error);
    return NextResponse.json({ error: "Could not upload the image." }, { status: 500 });
  }
}
