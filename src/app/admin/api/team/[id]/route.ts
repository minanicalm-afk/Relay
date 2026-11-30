import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { prisma } from "@/lib/prisma";
import { teamPhotoPathPattern } from "@/lib/team-photo";

const imageUrl = z.union([
  z.literal(""),
  z.null(),
  z.string().url(),
  z.string().regex(teamPhotoPathPattern),
]);

const updateSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().min(1),
  group: z.enum(["LEADERSHIP", "PARTNER"]),
  imageUrl: imageUrl.optional(),
});

type Props = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Props) {
  const session = await authorizeAdmin("team:write");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a name, role, and description." }, { status: 400 });
  }

  const data = parsed.data;
  try {
    await prisma.teamMember.update({
      where: { id },
      data: {
        name: data.name.trim(),
        role: data.role.trim(),
        description: data.description.trim(),
        group: data.group,
        imageUrl: data.imageUrl?.trim() ? data.imageUrl.trim() : null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not update that profile. The name may already be in this group." }, { status: 409 });
  }

  revalidatePath("/about");
  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Props) {
  const session = await authorizeAdmin("team:write");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.teamMember.delete({ where: { id } });
  } catch {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  revalidatePath("/about");
  return NextResponse.json({ ok: true });
}
