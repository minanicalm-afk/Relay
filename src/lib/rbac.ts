import type { Role } from "@prisma/client";

export type Permission =
  | "admin:access"
  | "submissions:read"
  | "submissions:write"
  | "devices:read"
  | "devices:write"
  | "users:read"
  | "users:write"
  | "team:read"
  | "team:write";

export const rolePermissions: Record<Role, Permission[]> = {
  SUPER_ADMIN: [
    "admin:access",
    "submissions:read",
    "submissions:write",
    "devices:read",
    "devices:write",
    "users:read",
    "users:write",
    "team:read",
    "team:write",
  ],
  ADMIN: [
    "admin:access",
    "submissions:read",
    "submissions:write",
    "devices:read",
    "devices:write",
    "users:read",
    "team:read",
    "team:write",
  ],
  STAFF: ["admin:access", "submissions:read", "submissions:write", "devices:read", "devices:write"],
  VIEWER: ["admin:access", "submissions:read", "devices:read", "users:read"],
  CUSTOMER: [],
};

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return rolePermissions[role]?.includes(permission) ?? false;
}
