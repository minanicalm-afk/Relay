"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";

export type TeamRow = {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string | null;
  group: "LEADERSHIP" | "PARTNER";
  sortOrder: number;
};

const emptyForm = {
  name: "",
  role: "",
  description: "",
  group: "LEADERSHIP" as TeamRow["group"],
  imageUrl: "",
  removeImage: false,
};

export function TeamManager({ members, canWrite }: { members: TeamRow[]; canWrite: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function startEdit(member: TeamRow) {
    setEditingId(member.id);
    setFile(null);
    setForm({
      name: member.name,
      role: member.role,
      description: member.description,
      group: member.group,
      imageUrl: member.imageUrl ?? "",
      removeImage: false,
    });
    setMessage("");
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setFile(null);
    setForm({ ...emptyForm });
  }

  async function uploadImage() {
    if (!file) return form.removeImage ? "" : form.imageUrl;
    const body = new FormData();
    body.set("image", file);
    const response = await fetch("/admin/api/team/image", { method: "POST", body });
    const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw new Error(data.error ?? "Could not upload the image.");
    return data.url;
  }

  async function save() {
    if (!form.name.trim() || !form.role.trim() || !form.description.trim()) {
      setError("Enter a name, role, and description.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const imageUrl = await uploadImage();
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        description: form.description.trim(),
        group: form.group,
        imageUrl,
      };
      const response = await fetch(editingId ? `/admin/api/team/${editingId}` : "/admin/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save this profile.");
        setBusy(false);
        return;
      }
      setMessage(editingId ? "Profile updated. The about page will show it." : "Profile added.");
      resetForm();
      setBusy(false);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this profile.");
      setBusy(false);
    }
  }

  async function remove(member: TeamRow) {
    if (!window.confirm(`Remove ${member.name} from the team page?`)) return;
    setError("");
    const response = await fetch(`/admin/api/team/${member.id}`, { method: "DELETE" });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not remove this profile.");
      return;
    }
    if (editingId === member.id) resetForm();
    setMessage(`${member.name} was removed from the about page.`);
    router.refresh();
  }

  const groups: { key: TeamRow["group"]; label: string }[] = [
    { key: "LEADERSHIP", label: "Leadership" },
    { key: "PARTNER", label: "Partners" },
  ];

  return (
    <div className="space-y-7">
      {canWrite && (
        <section className="rounded-3xl border border-forest-100 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            {editingId ? <Pencil className="h-4 w-4 text-forest-600" /> : <Plus className="h-4 w-4 text-forest-600" />}
            <h2 className="text-base font-semibold text-forest-950">{editingId ? "Edit profile" : "Add a person"}</h2>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="team-name">Name *</label>
              <input id="team-name" className="field-input" value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="team-role">Role *</label>
              <input id="team-role" className="field-input" value={form.role} onChange={(e) => setField("role", e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="team-group">Group *</label>
              <select id="team-group" className="field-input" value={form.group} onChange={(e) => setField("group", e.target.value as TeamRow["group"])}>
                <option value="LEADERSHIP">Leadership</option>
                <option value="PARTNER">Partner</option>
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="team-image">Profile image</label>
              <input
                id="team-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="field-input"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setField("removeImage", false);
                }}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="team-description">Description *</label>
              <textarea id="team-description" className="field-input min-h-24" value={form.description} onChange={(e) => setField("description", e.target.value)} />
            </div>
          </div>
          {form.imageUrl && !form.removeImage && (
            <div className="mt-4 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.imageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
              <button type="button" className="text-sm font-semibold text-red-700" onClick={() => setField("removeImage", true)}>
                Remove photo
              </button>
            </div>
          )}
          {form.removeImage && <p className="mt-3 text-sm text-forest-800">The photo will be removed and the initials will show instead.</p>}
          {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
          {message && <p className="mt-4 text-sm font-medium text-forest-700">{message}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={save} disabled={busy} className="rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-lime-300 disabled:opacity-60">
              {busy ? "Saving..." : editingId ? "Save profile" : "Add to team"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="rounded-full border border-forest-200 px-5 py-2.5 text-sm font-semibold text-forest-900">
                Cancel
              </button>
            )}
          </div>
        </section>
      )}

      {groups.map((group) => {
        const rows = members.filter((member) => member.group === group.key);
        return (
          <section key={group.key} className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-forest-500">{group.label}</h2>
            {rows.length === 0 && <p className="text-sm text-forest-900/70">No one in this group yet.</p>}
            <div className="grid gap-3">
              {rows.map((member) => (
                <article key={member.id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-forest-100 bg-white p-4">
                  {member.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.imageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-forest-800 text-sm font-bold text-lime-300">
                      {member.name.slice(0, 1)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-forest-950">{member.name}</p>
                    <p className="text-sm text-forest-700">{member.role}</p>
                    <p className="mt-1 text-sm text-forest-900/70">{member.description}</p>
                  </div>
                  {canWrite && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEdit(member)} className="rounded-full border border-forest-200 px-4 py-2 text-sm font-semibold text-forest-900">
                        Edit
                      </button>
                      <button type="button" onClick={() => remove(member)} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700">
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
