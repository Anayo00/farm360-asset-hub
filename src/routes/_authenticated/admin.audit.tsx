import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/audit")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AuditLog,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

type AuditRow = {
  id: string;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  summary: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

const q = {
  queryKey: ["admin-audit"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    return (data ?? []) as AuditRow[];
  },
};

const ACTION_COLOR: Record<string, string> = {
  project: "bg-forest-soft text-forest-deep",
  lead: "bg-accent text-accent-foreground",
  update: "bg-bone text-ink",
  report: "bg-[oklch(0.95_0.04_78)] text-[oklch(0.4_0.08_78)]",
  media: "bg-muted text-muted-foreground",
};

function colorFor(action: string) {
  const head = action.split(".")[0];
  return ACTION_COLOR[head] ?? "bg-muted text-muted-foreground";
}

function AuditLog() {
  const { data: rows } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const ch = supabase
      .channel("admin-audit-rt")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "audit_logs" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-audit"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const types = Array.from(new Set(rows.map((r) => r.action.split(".")[0])));
  const filtered = filter === "all" ? rows : rows.filter((r) => r.action.startsWith(filter));

  return (
    <AdminShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Compliance · Live</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Admin Audit Log</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Every administrative action is recorded. Showing latest {filtered.length} entries.
          </p>
        </div>
        <div className="flex flex-wrap gap-px bg-rule">
          {["all", ...types].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] ${filter === t ? "bg-forest text-bone" : "bg-background text-ink hover:bg-bone/60"}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 border border-rule bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-rule bg-bone/40">
            <tr className="text-left">
              <Th>When</Th><Th>Actor</Th><Th>Action</Th><Th>Entity</Th><Th>Detail</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">No audit entries yet.</td></tr>
            )}
            {filtered.map((r) => (
              <tr key={r.id} className="border-b border-rule align-top">
                <Td><span className="font-mono text-[11px] text-muted-foreground">{new Date(r.created_at).toLocaleString("en-GB")}</span></Td>
                <Td><span className="text-ink">{r.actor_email ?? "—"}</span></Td>
                <Td><span className={`inline-block px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] ${colorFor(r.action)}`}>{r.action}</span></Td>
                <Td><span className="font-mono text-[11px] text-muted-foreground">{r.entity_type}{r.entity_id ? ` · ${r.entity_id.slice(0, 8)}` : ""}</span></Td>
                <Td><span className="text-ink">{r.summary}</span></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</th>; }
function Td({ children }: { children: React.ReactNode }) { return <td className="px-4 py-3">{children}</td>; }
