import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { uploadToMedia, mediaTypeFromFile } from "@/lib/upload";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/media")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminMedia,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error.message}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const q = {
  queryKey: ["admin-media"],
  queryFn: async () => {
    const [media, projects] = await Promise.all([
      supabase.from("media").select("*, projects(name)").order("created_at", { ascending: false }),
      supabase.from("projects").select("id,name").order("name"),
    ]);
    if (media.error) throw media.error;
    return { media: media.data ?? [], projects: projects.data ?? [] };
  },
};

function AdminMedia() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string>("");
  const [caption, setCaption] = useState("");

  useEffect(() => {
    const ch = supabase
      .channel("admin-media-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "media" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-media"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setErr(null); setUploading(true);
    try {
      let i = 0;
      for (const file of Array.from(files)) {
        i += 1;
        setProgress(`Uploading ${i} of ${files.length}: ${file.name}`);
        const url = await uploadToMedia(file, projectId || "general");
        const { error } = await supabase.from("media").insert({
          project_id: projectId || null,
          type: mediaTypeFromFile(file),
          url,
          caption: caption || null,
        });
        if (error) throw error;
      }
      setCaption("");
      qc.invalidateQueries({ queryKey: ["admin-media"] });
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false); setProgress("");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this media item?")) return;
    await supabase.from("media").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-media"] });
  }

  return (
    <AdminShell>
      <div>
        <p className="eyebrow">Media Center</p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Upload photos & drone footage</h1>
        <p className="mt-1 text-sm text-muted-foreground">Files appear instantly on the public Media page.</p>
      </div>

      <div className="mt-6 border border-rule bg-background p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="eyebrow">Attach to project (optional)</label>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
              <option value="">— General —</option>
              {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div>
            <label className="eyebrow">Caption (optional)</label>
            <input value={caption} onChange={(e) => setCaption(e.target.value)} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
          </div>
        </div>
        <label className="mt-5 flex cursor-pointer items-center justify-center border border-dashed border-rule bg-bone/30 py-10 text-center hover:bg-bone/60">
          <div>
            <p className="font-display text-base font-semibold text-ink">{uploading ? progress : "Click to upload or drop files"}</p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Images · Video · PDF</p>
          </div>
          <input type="file" multiple accept="image/*,video/*,.pdf" disabled={uploading} className="hidden" onChange={(e) => onFiles(e.target.files)} />
        </label>
        {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.media.length === 0 && <p className="col-span-full text-sm text-muted-foreground">No media yet.</p>}
        {data.media.map((m) => (
          <article key={m.id} className="group relative border border-rule bg-background">
            <div className="aspect-[4/3] overflow-hidden bg-bone/40">
              {m.type === "image" && <img src={m.url} alt={m.caption ?? ""} className="h-full w-full object-cover" />}
              {m.type === "video" && <video src={m.url} controls className="h-full w-full object-cover" />}
              {m.type === "document" && (
                <a href={m.url} target="_blank" rel="noreferrer" className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  View document ↗
                </a>
              )}
            </div>
            <div className="flex items-start justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                  {formatDate(m.created_at)} · {m.type}
                </p>
                <p className="truncate text-sm text-ink">{m.caption ?? "—"}</p>
                <p className="truncate text-xs text-muted-foreground">{(m as { projects?: { name?: string } | null }).projects?.name ?? "General"}</p>
              </div>
              <button onClick={() => remove(m.id)} className="font-mono text-[11px] uppercase text-destructive">Delete</button>
            </div>
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
