import { headers } from "next/headers";
import { getSession } from "./auth";
import type { SessionPayload } from "./auth-edge";
import { can, type Permission } from "./rbac";

export async function isCrossSiteRequest(): Promise<boolean> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function authorizeAdmin(permission: Permission): Promise<SessionPayload | null> {
  if (await isCrossSiteRequest()) return null;
  const session = await getSession();
  if (!session || !session.sub || !can(session.role, permission)) return null;
  return session;
}
