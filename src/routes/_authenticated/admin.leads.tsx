import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";
import { logAudit } from "@/lib/audit";

export const Route = createFileRoute("/_authenticated/admin/leads")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminLeads,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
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
  { id: "new", label: "New", accent: "bg-accent text-accent-foreground", allowed: ["contacted", "closed"] },
  { id: "contacted", label: "Contacted", accent: "bg-bone text-ink", allowed: ["qualified", "closed", "new"] },
  { id: "qualified", label: "Qualified", accent: "bg-forest text-bone", allowed: ["closed", "contacted"] },
  { id: "closed", label: "Closed", accent: "bg-muted text-muted-foreground", allowed: ["new", "contacted"] },
] as const;

type Stage = typeof STAGES[number]["id"];
type Lead = {
  id: string; name: string; email: string; phone: string | null; organization: string | null;
  type: string; message: string | null; status: Stage; created_at: string;
  notes: string | null; assigned_to: string | null; last_contacted_at: string | null;
  closed_reason: string | null; priority: string;
};

function AdminLeads() {
  const { data: leads } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [open, setOpen] = useState<Lead | null>(null);
  const [moveErr, setMoveErr] = useState<string | null>(null);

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

  async function move(l: Lead, status: Stage) {
    setMoveErr(null);
    const patch: Record<string, unknown> = { status };
    if (status === "closed" && !l.closed_reason) {
      const reason = prompt("Reason for closing? (e.g. Not qualified, No response, Won, Lost)");
      if (reason === null) return;
      patch.closed_reason = reason || "Marked closed";
    }
    const { error } = await supabase.from("leads").update(patch as never).eq("id", l.id);
    if (error) {
      setMoveErr(error.message);
      setTimeout(() => setMoveErr(null), 4000);
      return;
    }
    await logAudit("lead.status_change", "lead", l.id, `${l.name}: ${l.status} → ${status}`, { from: l.status, to: status });
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }

  async function remove(l: Lead) {
    if (!confirm(`Delete lead from ${l.name}?`)) return;
    await supabase.from("leads").delete().eq("id", l.id);
    await logAudit("lead.delete", "lead", l.id, `Deleted lead from ${l.name}`);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }

  async function saveDetails(l: Lead, patch: Partial<Lead>) {
    const { error } = await supabase.from("leads").update(patch as never).eq("id", l.id);
    if (error) { alert(error.message); return; }
    await logAudit("lead.update", "lead", l.id, `Updated ${l.name}`, patch as Record<string, unknown>);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
    setOpen(null);
  }

  const byStage = (s: Stage) => (leads as Lead[]).filter((l) => l.status === s);

  return (
    <AdminShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">CRM · Lifecycle-Enforced</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Leads Pipeline</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {leads.length} total · transitions follow <span className="font-mono">new → contacted → qualified → closed</span>.
          </p>
        </div>
      </div>

      {moveErr && (
        <div className="mt-4 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {moveErr}
        </div>
      )}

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
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                      {formatDate(l.created_at)} · {l.type.replace("_", " ")}
                      {l.priority === "high" && <span className="ml-2 text-gold">★ HIGH</span>}
                    </p>
                    <button onClick={() => setOpen(l)} className="mt-1 block text-left font-display text-sm font-semibold text-ink hover:text-forest">
                      {l.name}
                    </button>
                    <p className="truncate text-xs text-muted-foreground">{l.email}</p>
                    {l.organization && <p className="truncate text-xs text-muted-foreground">{l.organization}</p>}
                    {l.notes && <p className="mt-2 line-clamp-2 text-xs text-foreground/80 italic">{l.notes}</p>}
                    {l.last_contacted_at && (
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground">Last contact: {formatDate(l.last_contacted_at)}</p>
                    )}
                    {l.closed_reason && (
                      <p className="mt-1 font-mono text-[10px] text-muted-foreground">Closed: {l.closed_reason}</p>
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      <select
                        value=""
                        onChange={(e) => e.target.value && move(l, e.target.value as Stage)}
                        className="flex-1 border border-rule bg-background px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em]"
                      >
                        <option value="">Move to →</option>
                        {(STAGES.find((s) => s.id === l.status)?.allowed ?? []).map((next) => (
                          <option key={next} value={next}>{STAGES.find((s) => s.id === next)?.label}</option>
                        ))}
                      </select>
                      <button onClick={() => remove(l)} className="font-mono text-[10px] uppercase text-destructive" aria-label="Delete">✕</button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 sm:p-10" onClick={() => setOpen(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-xl space-y-4 border border-rule bg-background p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Lead Detail</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-ink">{open.name}</h2>
                <p className="text-xs text-muted-foreground">{open.email}{open.organization ? ` · ${open.organization}` : ""}</p>
              </div>
              <button onClick={() => setOpen(null)} className="font-mono text-[11px] uppercase text-muted-foreground">Close ✕</button>
            </div>
            {open.message && (
              <div className="border border-rule bg-bone/40 p-3 text-sm text-foreground/90">{open.message}</div>
            )}
            <LeadEditor lead={open} onSave={(patch) => saveDetails(open, patch)} />
          </div>
        </div>
      )}
    </AdminShell>
  );
}

function LeadEditor({ lead, onSave }: { lead: Lead; onSave: (patch: Partial<Lead>) => void }) {
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [priority, setPriority] = useState(lead.priority ?? "normal");
  return (
    <div className="space-y-4">
      <div>
        <label className="eyebrow">Internal notes</label>
        <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-forest focus:outline-none" placeholder="Conversation log, qualification notes, next steps…" />
      </div>
      <div>
        <label className="eyebrow">Priority</label>
        <div className="mt-2 flex gap-px bg-rule">
          {["normal", "high"].map((p) => (
            <button key={p} type="button" onClick={() => setPriority(p)} className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] ${priority === p ? "bg-forest text-bone" : "bg-background text-ink"}`}>{p}</button>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <button onClick={() => onSave({ notes: notes || null, priority })} className="h-10 bg-forest px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone hover:bg-forest-deep">Save changes</button>
      </div>
    </div>
  );
}
