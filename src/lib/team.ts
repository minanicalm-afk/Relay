import type { TeamGroup } from "@prisma/client";
import { leadership, partners } from "./data";
import { prisma } from "./prisma";

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "N";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const starter = [
  ...leadership.map((member, index) => ({
    name: member.name,
    role: member.role,
    description: member.description,
    group: "LEADERSHIP" as TeamGroup,
    sortOrder: index,
  })),
  ...partners.map((member, index) => ({
    name: member.name,
    role: member.role,
    description: member.description,
    group: "PARTNER" as TeamGroup,
    sortOrder: index,
  })),
];

export async function ensureTeamMembers() {
  const count = await prisma.teamMember.count();
  if (count > 0) return;
  for (const member of starter) {
    await prisma.teamMember.create({ data: member });
  }
}
