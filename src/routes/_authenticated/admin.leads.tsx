import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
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

const STATUS = ["new", "contacted", "qualified", "closed"] as const;

function AdminLeads() {
  const { data: leads } = useSuspenseQuery(q);
  const qc = useQueryClient();

  async function setStatus(id: string, status: typeof STATUS[number]) {
    await supabase.from("leads").update({ status }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["admin-leads"] });
  }

  return (
    <AdminShell>
      <p className="eyebrow">CRM</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Leads & Inquiries</h1>

      <div className="mt-8 space-y-3">
        {leads.length === 0 && <p className="text-sm text-muted-foreground">No leads yet.</p>}
        {leads.map((l) => (
          <article key={l.id} className="border border-rule bg-background p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(l.created_at)} · {l.type.replace("_", " ")}</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-ink">{l.name}</h3>
                <p className="text-sm text-muted-foreground">{l.email}{l.phone ? ` · ${l.phone}` : ""}{l.organization ? ` · ${l.organization}` : ""}</p>
              </div>
              <select value={l.status} onChange={(e) => setStatus(l.id, e.target.value as typeof STATUS[number])} className="border border-rule bg-background px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em]">
                {STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {l.message && <p className="mt-3 text-sm text-foreground/80">{l.message}</p>}
          </article>
        ))}
      </div>
    </AdminShell>
  );
}
