import { NextResponse } from "next/server";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { loadDeviceFile } from "@/lib/device-files";

type Props = { params: Promise<{ path: string[] }> };

export async function GET(_request: Request, { params }: Props) {
  const session = await authorizeAdmin("devices:read");
  if (!session) return new NextResponse("Unauthorized", { status: 401 });

  const { path } = await params;
  const pathname = path.map((part) => decodeURIComponent(part)).join("/");
  const file = await loadDeviceFile(pathname);
  if (!file) return new NextResponse("Not found", { status: 404 });

  const filename = (pathname.split("/").pop() ?? "file").replace(/[^A-Za-z0-9._-]/g, "") || "file";
  return new NextResponse(Buffer.from(file.bytes), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
