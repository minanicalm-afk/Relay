import { requirePermission } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { ensureTeamMembers } from "@/lib/team";
import { TeamManager } from "@/components/admin/TeamManager";

export const dynamic = "force-dynamic";
export const metadata = { title: "Team" };

export default async function AdminTeamPage() {
  const session = await requirePermission("team:read");
  await ensureTeamMembers();
  const members = await prisma.teamMember.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-forest-500">About page</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">Team</h1>
        <p className="mt-2 max-w-2xl text-sm text-forest-900/75">
          Update the leadership and partner cards on the About page. A new photo, name, role, or description shows there as soon as you save. Removing someone takes their card off the page.
        </p>
      </div>
      <TeamManager
        canWrite={can(session.role, "team:write")}
        members={members.map((member) => ({
          id: member.id,
          name: member.name,
          role: member.role,
          description: member.description,
          imageUrl: member.imageUrl,
          group: member.group,
          sortOrder: member.sortOrder,
        }))}
      />
    </div>
  );
}
