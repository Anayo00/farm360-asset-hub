import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber, statusLabel } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminProjects,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error.message}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const q = {
  queryKey: ["admin-projects"],
  queryFn: async () => {
    const { data, error } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function AdminProjects() {
  const { data: projects } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true); setErr(null);
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const row = {
      name,
      slug: slugify(name),
      location: String(fd.get("location") || ""),
      country: String(fd.get("country") || "") || null,
      objective: String(fd.get("objective") || "") || null,
      description: String(fd.get("description") || "") || null,
      size_acres: Number(fd.get("size_acres") || 0),
      status: String(fd.get("status") || "planning") as "planning" | "active" | "mature" | "completed",
      progress: Number(fd.get("progress") || 0),
      cover_image_url: String(fd.get("cover_image_url") || "") || null,
      is_featured: fd.get("is_featured") === "on",
      is_published: true,
    };
    const { error } = await supabase.from("projects").insert(row);
    setSaving(false);
    if (error) { setErr(error.message); return; }
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function updateProgress(id: string, progress: number) {
    await supabase.from("projects").update({ progress }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  async function remove(id: string) {
    if (!confirm("Delete this project?")) return;
    await supabase.from("projects").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-projects"] });
  }

  return (
    <AdminShell>
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">Projects</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Project Management</h1>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="h-10 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone">
          {open ? "Cancel" : "+ New Project"}
        </button>
      </div>

      {open && (
        <form onSubmit={create} className="mt-6 border border-rule bg-background p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="name" label="Name" required />
            <Input name="location" label="Location" required />
            <Input name="country" label="Country" />
            <Input name="size_acres" label="Size (acres)" type="number" required />
            <Input name="objective" label="Objective" />
            <Input name="cover_image_url" label="Cover image URL" />
            <div>
              <label className="eyebrow">Status</label>
              <select name="status" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="mature">Mature</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <Input name="progress" label="Progress %" type="number" defaultValue="0" />
          </div>
          <div>
            <label className="eyebrow">Description</label>
            <textarea name="description" rows={3} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="is_featured" /> Featured on homepage
          </label>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <button disabled={saving} className="h-10 bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone disabled:opacity-60">
            {saving ? "Saving…" : "Create project"}
          </button>
        </form>
      )}

      <div className="mt-8 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-rule bg-bone/50">
            <tr className="text-left">
              <Th>Name</Th><Th>Location</Th><Th>Size</Th><Th>Status</Th><Th>Progress</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id} className="border-b border-rule">
                <Td><span className="font-display font-semibold text-ink">{p.name}</span></Td>
                <Td>{p.location}</Td>
                <Td>{formatNumber(p.size_acres)} ac</Td>
                <Td><span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase">{statusLabel(p.status)}</span></Td>
                <Td>
                  <input
                    type="number" min={0} max={100} defaultValue={p.progress}
                    onBlur={(e) => updateProgress(p.id, Number(e.target.value))}
                    className="w-20 border border-rule px-2 py-1 text-sm"
                  />%
                </Td>
                <Td>
                  <button onClick={() => remove(p.id)} className="font-mono text-[11px] uppercase text-destructive">Delete</button>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function Input({ name, label, type = "text", required, defaultValue }: { name: string; label: string; type?: string; required?: boolean; defaultValue?: string }) {
  return (
    <div>
      <label className="eyebrow">{label}{required && " *"}</label>
      <input name={name} type={type} required={required} defaultValue={defaultValue} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none" />
    </div>
  );
}
function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</th>; }
function Td({ children }: { children: React.ReactNode }) { return <td className="px-4 py-3 align-middle">{children}</td>; }
