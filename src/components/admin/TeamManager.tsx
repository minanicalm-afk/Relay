"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { teamPhotoSrc } from "@/lib/team-photo";

export type TeamRow = {
  id: string;
  name: string;
  role: string;
  description: string;
  imageUrl: string | null;
  group: "LEADERSHIP" | "PARTNER";
  sortOrder: number;
};

type Draft = {
  name: string;
  role: string;
  description: string;
  group: TeamRow["group"];
  imageUrl: string;
  removeImage: boolean;
};

const emptyDraft: Draft = {
  name: "",
  role: "",
  description: "",
  group: "LEADERSHIP",
  imageUrl: "",
  removeImage: false,
};

function draftFrom(member: TeamRow): Draft {
  return {
    name: member.name,
    role: member.role,
    description: member.description,
    group: member.group,
    imageUrl: member.imageUrl ?? "",
    removeImage: false,
  };
}

export function TeamManager({ members, canWrite }: { members: TeamRow[]; canWrite: boolean }) {
  const router = useRouter();
  const [addForm, setAddForm] = useState<Draft>({ ...emptyDraft });
  const [addFile, setAddFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Draft>({ ...emptyDraft });
  const [editFile, setEditFile] = useState<File | null>(null);
  const [busy, setBusy] = useState<"add" | "edit" | "remove" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function setAdd<K extends keyof Draft>(key: K, value: Draft[K]) {
    setAddForm((prev) => ({ ...prev, [key]: value }));
  }

  function setEdit<K extends keyof Draft>(key: K, value: Draft[K]) {
    setEditForm((prev) => ({ ...prev, [key]: value }));
  }

  function startEdit(member: TeamRow) {
    setEditingId(member.id);
    setEditFile(null);
    setEditForm(draftFrom(member));
    setMessage("");
    setError("");
  }

  async function uploadImage(file: File | null, currentUrl: string, removeImage: boolean) {
    if (!file) return removeImage ? "" : currentUrl;
    const body = new FormData();
    body.set("image", file);
    const response = await fetch("/admin/api/team/image", { method: "POST", body });
    const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw new Error(data.error ?? "Could not upload the image.");
    return data.url;
  }

  async function save(kind: "add" | "edit") {
    const form = kind === "add" ? addForm : editForm;
    if (!form.name.trim() || !form.role.trim() || !form.description.trim()) {
      setError("Enter a name, role, and description.");
      return;
    }

    setBusy(kind);
    setError("");
    setMessage("");

    try {
      const imageUrl = await uploadImage(
        kind === "add" ? addFile : editFile,
        form.imageUrl,
        form.removeImage,
      );
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        description: form.description.trim(),
        group: form.group,
        imageUrl,
      };
      const response = await fetch(kind === "edit" && editingId ? `/admin/api/team/${editingId}` : "/admin/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save this profile.");
        setBusy(null);
        return;
      }
      setMessage(kind === "edit" ? "Profile updated. The about page will show it." : "Profile added.");
      if (kind === "add") {
        setAddForm({ ...emptyDraft });
        setAddFile(null);
      } else {
        setEditingId(null);
        setEditFile(null);
      }
      setBusy(null);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this profile.");
      setBusy(null);
    }
  }

  async function remove(member: TeamRow) {
    if (!window.confirm(`Remove ${member.name} from the team page?`)) return;
    setBusy("remove");
    setError("");
    const response = await fetch(`/admin/api/team/${member.id}`, { method: "DELETE" });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not remove this profile.");
      setBusy(null);
      return;
    }
    if (editingId === member.id) setEditingId(null);
    setMessage(`${member.name} was removed from the about page.`);
    setBusy(null);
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
            <Plus className="h-4 w-4 text-forest-600" />
            <h2 className="text-base font-semibold text-forest-950">Add a person</h2>
          </div>
          <ProfileFields
            idPrefix="add"
            form={addForm}
            onChange={setAdd}
            onFile={(next) => {
              setAddFile(next);
              setAdd("removeImage", false);
            }}
          />
          <div className="mt-5">
            <button type="button" onClick={() => save("add")} disabled={busy !== null} className="rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-lime-300 disabled:opacity-60">
              {busy === "add" ? "Saving..." : "Add to team"}
            </button>
          </div>
        </section>
      )}

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {message && <p className="text-sm font-medium text-forest-700">{message}</p>}

      {groups.map((group) => {
        const rows = members.filter((member) => member.group === group.key);
        return (
          <section key={group.key} className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-forest-500">{group.label}</h2>
            {rows.length === 0 && <p className="text-sm text-forest-900/70">No one in this group yet.</p>}
            <div className="grid gap-3">
              {rows.map((member) => {
                const editing = editingId === member.id;
                return (
                  <article key={member.id} className="rounded-3xl border border-forest-100 bg-white p-4">
                    {editing ? (
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <Pencil className="h-4 w-4 text-forest-600" />
                          <h3 className="text-base font-semibold text-forest-950">Edit {member.name}</h3>
                        </div>
                        <ProfileFields
                          idPrefix={`edit-${member.id}`}
                          form={editForm}
                          onChange={setEdit}
                          onFile={(next) => {
                            setEditFile(next);
                            setEdit("removeImage", false);
                          }}
                        />
                        <div className="mt-5 flex flex-wrap gap-3">
                          <button type="button" onClick={() => save("edit")} disabled={busy !== null} className="rounded-full bg-forest-900 px-5 py-2.5 text-sm font-semibold text-lime-300 disabled:opacity-60">
                            {busy === "edit" ? "Saving..." : "Save profile"}
                          </button>
                          <button type="button" onClick={() => setEditingId(null)} className="rounded-full border border-forest-200 px-5 py-2.5 text-sm font-semibold text-forest-900">
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-4">
                        {member.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={teamPhotoSrc(member.imageUrl) ?? member.imageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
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
                            <button type="button" onClick={() => remove(member)} disabled={busy !== null} className="inline-flex items-center gap-1 rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 disabled:opacity-60">
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ProfileFields({
  idPrefix,
  form,
  onChange,
  onFile,
}: {
  idPrefix: string;
  form: Draft;
  onChange: <K extends keyof Draft>(key: K, value: Draft[K]) => void;
  onFile: (file: File | null) => void;
}) {
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor={`${idPrefix}-name`}>Name *</label>
          <input id={`${idPrefix}-name`} className="field-input" value={form.name} onChange={(e) => onChange("name", e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor={`${idPrefix}-role`}>Role *</label>
          <input id={`${idPrefix}-role`} className="field-input" value={form.role} onChange={(e) => onChange("role", e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor={`${idPrefix}-group`}>Group *</label>
          <select id={`${idPrefix}-group`} className="field-input" value={form.group} onChange={(e) => onChange("group", e.target.value as TeamRow["group"])}>
            <option value="LEADERSHIP">Leadership</option>
            <option value="PARTNER">Partner</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor={`${idPrefix}-image`}>Profile image</label>
          <input
            id={`${idPrefix}-image`}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="field-input"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor={`${idPrefix}-description`}>Description *</label>
          <textarea id={`${idPrefix}-description`} className="field-input min-h-24" value={form.description} onChange={(e) => onChange("description", e.target.value)} />
        </div>
      </div>
      {form.imageUrl && !form.removeImage && (
        <div className="mt-4 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={teamPhotoSrc(form.imageUrl) ?? form.imageUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
          <button type="button" className="text-sm font-semibold text-red-700" onClick={() => onChange("removeImage", true)}>
            Remove photo
          </button>
        </div>
      )}
      {form.removeImage && <p className="mt-3 text-sm text-forest-800">The photo will be removed and the initials will show instead.</p>}
    </div>
  );
}
