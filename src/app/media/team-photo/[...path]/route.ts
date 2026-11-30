import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { teamBlobPathPattern } from "@/lib/team-photo";

type Props = { params: Promise<{ path: string[] }> };

export async function GET(_request: Request, { params }: Props) {
  const { path } = await params;
  const pathname = path.join("/");
  if (!teamBlobPathPattern.test(pathname)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const result = await get(pathname, { access: "private" }).catch(() => null);
  if (!result || result.statusCode !== 200 || !result.stream) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!result.blob.contentType.startsWith("image/")) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(result.stream, {
    headers: {
      "Content-Type": result.blob.contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
