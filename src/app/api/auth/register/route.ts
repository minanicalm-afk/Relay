import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth";
import { createEmailVerifyToken, sendVerificationEmail } from "@/lib/email-verify";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional(),
  password: z.string().min(8).max(200),
});

const generic = {
  ok: true,
  message: "Check your email for a confirmation link. If you already have an account, sign in.",
};

export async function POST(request: Request) {
  const allowed = await rateLimit(`register:${clientIp(request)}`, 5, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json(tooMany(), { status: 429 });

  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your name, a valid email, and a password of at least 8 characters." },
      { status: 400 },
    );
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(generic);
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      phone: parsed.data.phone?.trim() || null,
      passwordHash: await hashPassword(parsed.data.password),
      hasPassword: true,
      emailVerified: false,
      role: "CUSTOMER",
      active: true,
    },
  });

  const token = await createEmailVerifyToken(user.id, user.email);
  const link = new URL(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, request.url).toString();
  try {
    await sendVerificationEmail(user.email, link);
  } catch (error) {
    console.error("Verification email failed:", error instanceof Error ? error.message : "send failed");
  }

  return NextResponse.json(generic, { status: 201 });
}
