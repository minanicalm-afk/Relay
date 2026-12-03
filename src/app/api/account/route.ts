import { NextResponse } from "next/server";
import { z } from "zod";
import { createSession, getSession, hashPassword, verifyPassword } from "@/lib/auth";
import { createEmailVerifyToken, sendVerificationEmail } from "@/lib/email-verify";
import { isCrossSiteRequest } from "@/lib/authorize-admin";
import { prisma } from "@/lib/prisma";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional(),
  currentPassword: z.string().max(200).optional(),
  newPassword: z.string().max(200).optional(),
});

export async function PATCH(request: Request) {
  if (await isCrossSiteRequest()) {
    return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
  }
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your name and a valid email." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user || !user.active) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  if (email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email } });
    if (taken) return NextResponse.json({ error: "That email is already in use." }, { status: 400 });
  }

  const nextPassword = parsed.data.newPassword?.trim();
  const emailChanged = email !== user.email;
  if (nextPassword) {
    if (nextPassword.length < 8) {
      return NextResponse.json({ error: "New passwords need at least 8 characters." }, { status: 400 });
    }
    if (user.hasPassword && (!parsed.data.currentPassword || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash)))) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name.trim(),
      email,
      phone: parsed.data.phone?.trim() || null,
      passwordHash: nextPassword ? await hashPassword(nextPassword) : undefined,
      hasPassword: nextPassword ? true : undefined,
      emailVerified: emailChanged ? false : undefined,
      sessionVersion: nextPassword || emailChanged ? { increment: 1 } : undefined,
    },
  });

  if (emailChanged) {
    const token = await createEmailVerifyToken(updated.id, updated.email);
    const link = new URL(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, request.url).toString();
    try {
      await sendVerificationEmail(updated.email, link);
    } catch (error) {
      console.error("Verification email failed:", error instanceof Error ? error.message : "send failed");
    }
  }

  await createSession({
    id: updated.id,
    email: updated.email,
    name: updated.name,
    role: updated.role,
    sessionVersion: updated.sessionVersion,
  });

  return NextResponse.json({ ok: true, name: updated.name, email: updated.email, phone: updated.phone });
}
