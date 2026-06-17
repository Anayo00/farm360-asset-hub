import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/leads")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminLeads,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error.message}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const q = {
  queryKey: ["admin-leads"],
  queryFn: async () => {
    const { data, error } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};

const STAGES = [
  { id: "new", label: "New", accent: "bg-sage/20 text-ink" },
  { id: "contacted", label: "Contacted", accent: "bg-bone text-ink" },
  { id: "qualified", label: "Qualified", accent: "bg-ink text-bone" },
  { id: "closed", label: "Closed", accent: "bg-muted text-muted-foreground" },
] as const;

type Stage = typeof STAGES[number]["id"];
type Lead = { id: string; name: string; email: string; phone: string | null; organization: string | null; type: string; message: string | null; status: Stage; created_at: string };

function AdminLeads() {
  const { data: leads } = useSuspenseQuery(q);
  const qc = useQueryClient();

  useEffect(() => {
    const ch = supabase
      .channel("admin-leads-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-leads"] });
        qc.invalidateQueries({ queryKey: ["admin-dash"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  async function move(id: string, status: Stage) {
    await supabase.from("leads").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }

  async function remove(id: string) {
    if (!confirm("Delete lead?")) return;
    await supabase.from("leads").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }

  const byStage = (s: Stage) => (leads as Lead[]).filter((l) => l.status === s);

  return (
    <AdminShell>
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">CRM · Live</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Leads Pipeline</h1>
          <p className="mt-1 text-sm text-muted-foreground">{leads.length} total · updates stream in real time.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const items = byStage(stage.id);
          return (
            <div key={stage.id} className="border border-rule bg-background">
              <div className="flex items-center justify-between border-b border-rule px-4 py-3">
                <span className={`px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${stage.accent}`}>{stage.label}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{items.length}</span>
              </div>
              <div className="space-y-2 p-3">
                {items.length === 0 && <p className="px-1 py-6 text-center text-xs text-muted-foreground">Empty</p>}
                {items.map((l) => (
                  <article key={l.id} className="border border-rule bg-bone/30 p-3">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(l.created_at)} · {l.type.replace("_", " ")}</p>
                    <p className="mt-1 font-display text-sm font-semibold text-ink">{l.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{l.email}</p>
                    {l.organization && <p className="truncate text-xs text-muted-foreground">{l.organization}</p>}
                    {l.message && <p className="mt-2 line-clamp-3 text-xs text-foreground/80">{l.message}</p>}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <select value={l.status} onChange={(e) => move(l.id, e.target.value as Stage)} className="flex-1 border border-rule bg-background px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em]">
                        {STAGES.map((s) => <option key={s.id} value={s.id}>→ {s.label}</option>)}
                      </select>
                      <button onClick={() => remove(l.id)} className="font-mono text-[10px] uppercase text-destructive">✕</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </AdminShell>
  );
}
