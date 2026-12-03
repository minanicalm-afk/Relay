import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  const allowed = await rateLimit(`login:${clientIp(request)}`, 10, 15 * 60 * 1000);
  if (!allowed) return NextResponse.json(tooMany(), { status: 429 });

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });

  if (!user || !user.active) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  if (user.hasPassword === false) {
    return NextResponse.json(
      { error: "This email uses Google sign-in. Continue with Google, then add a password from your profile if you want both." },
      { status: 401 },
    );
  }

  if (!(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await createSession(user);
  return NextResponse.json({
    ok: true,
    role: user.role,
    admin: user.role !== "CUSTOMER",
  });
}
