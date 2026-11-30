import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { prisma } from "@/lib/prisma";
import { teamPhotoPathPattern } from "@/lib/team-photo";

const imageUrl = z.union([z.literal(""), z.string().url(), z.string().regex(teamPhotoPathPattern)]);

const createSchema = z.object({
  name: z.string().min(1),
  role: z.string().min(1),
  description: z.string().min(1),
  group: z.enum(["LEADERSHIP", "PARTNER"]),
  imageUrl: imageUrl.optional(),
});

export async function POST(request: Request) {
  const session = await authorizeAdmin("team:write");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a name, role, and description." }, { status: 400 });
  }

  const data = parsed.data;
  const last = await prisma.teamMember.findFirst({
    where: { group: data.group },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  try {
    const member = await prisma.teamMember.create({
      data: {
        name: data.name.trim(),
        role: data.role.trim(),
        description: data.description.trim(),
        group: data.group,
        imageUrl: data.imageUrl?.trim() || null,
        sortOrder: (last?.sortOrder ?? -1) + 1,
      },
    });
    revalidatePath("/about");
    return NextResponse.json({ ok: true, id: member.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "That person is already in this group." }, { status: 409 });
  }
}
