import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { getAuthSecret, SESSION_COOKIE } from "./auth-secret";
import { can, type Permission } from "./rbac";
import type { SessionPayload } from "./auth-edge";
import { prisma } from "./prisma";

export { SESSION_COOKIE };

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  sessionVersion?: number;
};

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}

export async function issueSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
    sessionVersion: user.sessionVersion ?? 0,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getAuthSecret());
}

export async function createSession(user: SessionUser): Promise<void> {
  const token = await issueSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "SUPER_ADMIN" &&
        payload.role !== "ADMIN" &&
        payload.role !== "STAFF" &&
        payload.role !== "VIEWER" &&
        payload.role !== "CUSTOMER")
    ) {
      return null;
    }

    const issuedAt = typeof payload.iat === "number" ? payload.iat : 0;
    if (!issuedAt || Date.now() / 1000 - issuedAt > 60 * 60 * 12) return null;
    const tokenVersion = typeof payload.sessionVersion === "number" ? payload.sessionVersion : 0;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, active: true, sessionVersion: true },
    });
    if (!user?.active || user.sessionVersion !== tokenVersion) return null;

    return {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/admin");
  if (!can(session.role, "admin:access")) redirect("/account");
  return session;
}

export async function requirePermission(permission: Permission): Promise<SessionPayload> {
  const session = await requireAdmin();
  if (!can(session.role, permission)) redirect("/admin");
  return session;
}

export async function getAdminUser() {
  const session = await requireAdmin();
  return prisma.user.findUnique({
    where: { id: session.sub },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
}
