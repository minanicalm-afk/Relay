import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createEmailVerifyToken, sendVerificationEmail } from "@/lib/email-verify";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.redirect(new URL("/sign-in?next=/account", request.url));

  const allowed = await rateLimit(`verify:${clientIp(request)}`, 5, 60 * 60 * 1000);
  const back = new URL("/account", request.url);
  if (!allowed) {
    back.searchParams.set("verify", "limited");
    return NextResponse.redirect(back);
  }

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (user?.active && !user.emailVerified) {
    const token = await createEmailVerifyToken(user.id, user.email);
    const link = new URL(`/api/auth/verify-email?token=${encodeURIComponent(token)}`, request.url).toString();
    try {
      await sendVerificationEmail(user.email, link);
    } catch (error) {
      console.error("Verification email failed:", error instanceof Error ? error.message : "send failed");
    }
  }

  back.searchParams.set("verify", "sent");
  return NextResponse.redirect(back);
}
