import { SignJWT, jwtVerify } from "jose";
import { getAuthSecret } from "./auth-secret";
import { prisma } from "./prisma";
import { Resend } from "resend";

export async function createEmailVerifyToken(userId: string, email: string): Promise<string> {
  return new SignJWT({ purpose: "email-verify", email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getAuthSecret());
}

export async function claimVerifiedSubmissions(userId: string, email: string) {
  await prisma.submission.updateMany({
    where: { email, customerId: null },
    data: { customerId: userId },
  });
}

export async function sendVerificationEmail(email: string, link: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const resend = new Resend(key);
  const from = process.env.RESEND_FROM?.trim() || "Novacycle <onboarding@resend.dev>";
  await resend.emails.send({
    from,
    to: email,
    subject: "Confirm your Novacycle email",
    text: `Confirm this email address so Novacycle can attach your form submissions to your account.\n\n${link}\n\nThis link expires in 24 hours. If you did not create an account, you can ignore this message.`,
  });
}

export async function verifyEmailToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (payload.purpose !== "email-verify" || typeof payload.sub !== "string" || typeof payload.email !== "string") {
      return false;
    }
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || !user.active || user.email.toLowerCase() !== payload.email.toLowerCase()) return false;
    if (!user.emailVerified) {
      await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } });
    }
    await claimVerifiedSubmissions(user.id, user.email.toLowerCase());
    return true;
  } catch {
    return false;
  }
}
