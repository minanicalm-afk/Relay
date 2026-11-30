import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { authorizeAdmin } from "@/lib/authorize-admin";
import { prisma } from "@/lib/prisma";

const createSchema = z.discriminatedUnion("method", [
  z.object({
    method: z.literal("password"),
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.nativeEnum(Role),
  }),
  z.object({
    method: z.literal("google"),
    email: z.string().email(),
    role: z.nativeEnum(Role),
  }),
]);

export async function POST(request: Request) {
  const session = await authorizeAdmin("users:write");
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    const google = body && typeof body === "object" && (body as { method?: string }).method === "google";
    return NextResponse.json(
      { error: google ? "Enter a valid email and choose a role." : "Name, email, an 8+ character password and role are required." },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "A user with that email already exists." }, { status: 400 });

  if (parsed.data.method === "google") {
    await prisma.user.create({
      data: {
        name: email.split("@")[0] || "Novacycle user",
        email,
        passwordHash: await hashPassword(randomBytes(32).toString("hex")),
        hasPassword: false,
        role: parsed.data.role,
        active: true,
      },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      passwordHash: await hashPassword(parsed.data.password),
      hasPassword: true,
      role: parsed.data.role,
      active: true,
    },
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
