import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, categoryLabel } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/updates")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminUpdates,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const q = {
  queryKey: ["admin-updates"],
  queryFn: async () => {
    const [updates, projects] = await Promise.all([
      supabase.from("project_updates").select("*, projects(name)").order("update_date", { ascending: false }),
      supabase.from("projects").select("id,name"),
    ]);
    return { updates: updates.data ?? [], projects: projects.data ?? [] };
  },
};

const CATEGORIES = ["land_prep", "planting", "maintenance", "harvest", "infrastructure", "milestone"] as const;

function AdminUpdates() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true); setErr(null);
    const fd = new FormData(e.currentTarget);
    const row = {
      project_id: String(fd.get("project_id") || ""),
      title: String(fd.get("title") || ""),
      description: String(fd.get("description") || "") || null,
      category: String(fd.get("category") || "milestone") as typeof CATEGORIES[number],
      media_url: String(fd.get("media_url") || "") || null,
      update_date: String(fd.get("update_date") || new Date().toISOString().slice(0, 10)),
    };
    const { error } = await supabase.from("project_updates").insert(row);
    setSaving(false);
    if (error) { setErr(error.message); return; }
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-updates"] });
  }

  async function remove(id: string) {
    if (!confirm("Delete update?")) return;
    await supabase.from("project_updates").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-updates"] });
  }

  return (
    <AdminShell>
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">Field Updates</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Log a new update</h1>
          <p className="mt-1 text-sm text-muted-foreground">Updates appear instantly on the public project page.</p>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="h-10 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone">
          {open ? "Cancel" : "+ New Update"}
        </button>
      </div>

      {open && (
        <form onSubmit={create} className="mt-6 border border-rule bg-background p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="eyebrow">Project *</label>
              <select required name="project_id" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
                <option value="">Select project</option>
                {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow">Category</label>
              <select name="category" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow">Title *</label>
              <input required name="title" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="eyebrow">Date</label>
              <input type="date" name="update_date" defaultValue={new Date().toISOString().slice(0, 10)} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="eyebrow">Description</label>
              <textarea name="description" rows={3} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
            </div>
            <div className="md:col-span-2">
              <label className="eyebrow">Media URL (optional)</label>
              <input name="media_url" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
            </div>
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <button disabled={saving} className="h-10 bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone disabled:opacity-60">
            {saving ? "Saving…" : "Publish update"}
          </button>
        </form>
      )}

      <ul className="mt-8 divide-y divide-rule border-y border-rule">
        {data.updates.map((u) => (
          <li key={u.id} className="grid grid-cols-12 gap-4 py-5">
            <div className="col-span-3 md:col-span-2">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(u.update_date)}</p>
            </div>
            <div className="col-span-9 md:col-span-2">
              <span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase">{categoryLabel(u.category)}</span>
            </div>
            <div className="col-span-12 md:col-span-6">
              <p className="font-display font-semibold text-ink">{u.title}</p>
              <p className="text-sm text-muted-foreground">{(u as { projects?: { name?: string } }).projects?.name}</p>
            </div>
            <div className="col-span-12 md:col-span-2 text-right">
              <button onClick={() => remove(u.id)} className="font-mono text-[11px] uppercase text-destructive">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
