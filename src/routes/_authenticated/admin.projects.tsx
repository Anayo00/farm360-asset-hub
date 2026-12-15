import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber, statusLabel } from "@/lib/format";
import { uploadToMedia } from "@/lib/upload";
import { logAudit } from "@/lib/audit";

export const Route = createFileRoute("/_authenticated/admin/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminProjects,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

type Status = "planning" | "active" | "mature" | "completed";
type Project = {
  id: string; name: string; slug: string; location: string; country: string | null;
  objective: string | null; description: string | null; size_acres: number;
  status: Status; progress: number; cover_image_url: string | null;
  is_featured: boolean; is_published: boolean;
};

const q = {
  queryKey: ["admin-projects"],
  queryFn: async () => {
    const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as Project[];
  },
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const EMPTY: Partial<Project> = { name: "", location: "", country: "", objective: "", description: "", size_acres: 0, status: "planning", progress: 0, cover_image_url: "", is_featured: false, is_published: true };

function AdminProjects() {
  const { data: projects } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Partial<Project> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const ch = supabase
      .channel("admin-projects-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "projects" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-projects"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true); setErr(null);
    const name = (editing.name ?? "").trim();
    const row = {
      name,
      slug: editing.slug || slugify(name),
      location: editing.location ?? "",
      country: editing.country || null,
      objective: editing.objective || null,
      description: editing.description || null,
      size_acres: Number(editing.size_acres ?? 0),
      status: (editing.status ?? "planning") as Status,
      progress: Number(editing.progress ?? 0),
      cover_image_url: editing.cover_image_url || null,
      is_featured: !!editing.is_featured,
      is_published: editing.is_published !== false,
    };
    const res = editing.id
      ? await supabase.from("projects").update(row).eq("id", editing.id)
      : await supabase.from("projects").insert(row);
    setSaving(false);
    if (res.error) { setErr(res.error.message); return; }
    await logAudit(editing.id ? "project.update" : "project.create", "project", editing.id ?? null, `${editing.id ? "Updated" : "Created"} ${row.name}`, { slug: row.slug });
    setEditing(null);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function uploadCover(file: File) {
    setUploading(true); setErr(null);
    try {
      const url = await uploadToMedia(file, "covers");
      setEditing((p) => p ? { ...p, cover_image_url: url } : p);
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
    }
  }

  async function updateProgress(id: string, progress: number) {
    await supabase.from("projects").update({ progress }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function toggleFeatured(p: Project) {
    await supabase.from("projects").update({ is_featured: !p.is_featured }).eq("id", p.id);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function remove(id: string) {
    const p = projects.find((x) => x.id === id);
    if (!confirm("Delete this project? This cannot be undone.")) return;
    await supabase.from("projects").delete().eq("id", id);
    await logAudit("project.delete", "project", id, `Deleted ${p?.name ?? "project"}`);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  return (
    <AdminShell>
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">Projects · Live</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Project Management</h1>
        </div>
        <button onClick={() => setEditing(EMPTY)} className="h-10 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone">
          + New Project
        </button>
      </div>

      <div className="mt-8 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-rule bg-bone/50">
            <tr className="text-left">
              <Th>Project</Th><Th>Location</Th><Th>Size</Th><Th>Status</Th><Th>Progress</Th><Th>Featured</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b border-rule">
                <Td>
                  <div className="flex items-center gap-3">
                    {p.cover_image_url ? <img src={p.cover_image_url} alt="" className="h-10 w-14 object-cover" /> : <div className="h-10 w-14 bg-bone" />}
                    <div>
                      <p className="font-display font-semibold text-ink">{p.name}</p>
                      <p className="font-mono text-[10px] uppercase text-muted-foreground">{p.slug}</p>
                    </div>
                  </div>
                </Td>
                <Td>{p.location}</Td>
                <Td>{formatNumber(p.size_acres)} ac</Td>
                <Td><span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase">{statusLabel(p.status)}</span></Td>
                <Td>
                  <input
                    type="number" min={0} max={100} defaultValue={p.progress}
                    onBlur={(e) => updateProgress(p.id, Number(e.target.value))}
                    className="w-16 border border-rule px-2 py-1 text-sm"
                  />%
                </Td>
                <Td>
                  <button onClick={() => toggleFeatured(p)} className="font-mono text-[11px] uppercase tracking-[0.16em]">
                    {p.is_featured ? "★ Yes" : "☆ No"}
                  </button>
                </Td>
                <Td>
                  <div className="flex gap-3">
                    <button onClick={() => setEditing(p)} className="font-mono text-[11px] uppercase text-ink">Edit</button>
                    <button onClick={() => remove(p.id)} className="font-mono text-[11px] uppercase text-destructive">Delete</button>
                  </div>
                </Td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-muted-foreground">No projects yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 sm:p-10" onClick={() => setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl space-y-4 border border-rule bg-background p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">{editing.id ? "Edit Project" : "New Project"}</h2>
              <button type="button" onClick={() => setEditing(null)} className="font-mono text-[11px] uppercase text-muted-foreground">Close ✕</button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name *"><input required value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={inp} /></Field>
              <Field label="Location *"><input required value={editing.location ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} className={inp} /></Field>
              <Field label="Country"><input value={editing.country ?? ""} onChange={(e) => setEditing({ ...editing, country: e.target.value })} className={inp} /></Field>
              <Field label="Size (acres) *"><input required type="number" value={editing.size_acres ?? 0} onChange={(e) => setEditing({ ...editing, size_acres: Number(e.target.value) })} className={inp} /></Field>
              <Field label="Objective"><input value={editing.objective ?? ""} onChange={(e) => setEditing({ ...editing, objective: e.target.value })} className={inp} /></Field>
              <Field label="Progress %"><input type="number" min={0} max={100} value={editing.progress ?? 0} onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })} className={inp} /></Field>
              <Field label="Status">
                <select value={editing.status ?? "planning"} onChange={(e) => setEditing({ ...editing, status: e.target.value as Status })} className={inp}>
                  <option value="planning">Planning</option><option value="active">Active</option><option value="mature">Mature</option><option value="completed">Completed</option>
                </select>
              </Field>
              <Field label="Cover image">
                <div className="space-y-2">
                  {editing.cover_image_url && <img src={editing.cover_image_url} alt="" className="h-24 w-full object-cover border border-rule" />}
                  <input type="file" accept="image/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadCover(e.target.files[0])} className="text-xs" />
                  {uploading && <p className="font-mono text-[10px] text-muted-foreground">Uploading…</p>}
                </div>
              </Field>
            </div>
            <Field label="Description">
              <textarea rows={4} value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={inp} />
            </Field>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!editing.is_featured} onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })} /> Featured on homepage</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={editing.is_published !== false} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /> Published</label>
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="h-10 border border-rule px-4 font-mono text-[11px] uppercase tracking-[0.16em]">Cancel</button>
              <button disabled={saving} className="h-10 bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone disabled:opacity-60">{saving ? "Saving…" : editing.id ? "Save changes" : "Create project"}</button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

const inp = "mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none";
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="eyebrow">{label}</label>{children}</div>;
}
function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</th>; }
function Td({ children }: { children: React.ReactNode }) { return <td className="px-4 py-3 align-middle">{children}</td>; }
