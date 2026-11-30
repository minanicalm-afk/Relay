import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { teamPhotoPath } from "@/lib/team-photo";

const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

function imageType(file: File) {
  if (allowed.has(file.type)) return file.type;
  const name = file.name.toLowerCase();
  if (name.endsWith(".png")) return "image/png";
  if (name.endsWith(".webp")) return "image/webp";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "image/jpeg";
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
  const contentType = imageType(file);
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
