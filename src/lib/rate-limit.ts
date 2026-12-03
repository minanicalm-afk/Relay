import { prisma, isDemoMode } from "./prisma";

const memory = new Map<string, { count: number; resetAt: number }>();

function memoryLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const current = memory.get(key);
  if (!current || current.resetAt <= now) {
    memory.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Returns true when the request is still inside the limit. */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  if (isDemoMode) return memoryLimit(key, limit, windowMs);

  try {
    return await databaseLimit(key, limit, windowMs);
  } catch (error) {
    console.error("Rate limit store failed:", error instanceof Error ? error.message : "unavailable");
    return memoryLimit(key, limit, windowMs);
  }
}

async function databaseLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const existing = await prisma.rateBucket.findUnique({ where: { key } });
  if (!existing || existing.resetAt <= now) {
    await prisma.rateBucket.upsert({
      where: { key },
      create: { key, count: 1, resetAt },
      update: { count: 1, resetAt },
    });
    return true;
  }
  if (existing.count >= limit) return false;
  await prisma.rateBucket.update({
    where: { key },
    data: { count: existing.count + 1 },
  });
  return true;
}

export function tooMany() {
  return { error: "Too many attempts. Wait a few minutes and try again." };
}
