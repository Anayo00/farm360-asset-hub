import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(dashQuery),
  component: Dashboard,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const dashQuery = {
  queryKey: ["admin-dash"],
  queryFn: async () => {
    const [projects, updates, leads, investors, media] = await Promise.all([
      supabase.from("projects").select("size_acres,status"),
      supabase.from("project_updates").select("id").gte("update_date", new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)),
      supabase.from("leads").select("id,status"),
      supabase.from("investors").select("id,amount"),
      supabase.from("media").select("id"),
    ]);
    const p = projects.data ?? [];
    return {
      totalProjects: p.length,
      totalAcres: p.reduce((s, r) => s + Number(r.size_acres || 0), 0),
      activeProjects: p.filter((r) => r.status === "active" || r.status === "mature").length,
      monthlyUpdates: updates.data?.length ?? 0,
      newLeads: leads.data?.filter((l) => l.status === "new").length ?? 0,
      totalLeads: leads.data?.length ?? 0,
      totalInvestors: investors.data?.length ?? 0,
      mediaCount: media.data?.length ?? 0,
    };
  },
};

function Dashboard() {
  const { data } = useSuspenseQuery(dashQuery);
  const qc = useQueryClient();

  useEffect(() => {
    const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-dash"] });
    const ch = supabase
      .channel("admin-dash-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "projects" }, invalidate)
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, invalidate)
      .on("postgres_changes", { event: "*", schema: "public", table: "project_updates" }, invalidate)
      .on("postgres_changes", { event: "*", schema: "public", table: "media" }, invalidate)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const cards = [
    ["Total Projects", formatNumber(data.totalProjects)],
    ["Acres Under Management", `${formatNumber(data.totalAcres)} ac`],
    ["Active / Mature", formatNumber(data.activeProjects)],
    ["Updates · Last 30 Days", formatNumber(data.monthlyUpdates)],
    ["New Leads", formatNumber(data.newLeads)],
    ["Total Leads", formatNumber(data.totalLeads)],
    ["Investors Tracked", formatNumber(data.totalInvestors)],
    ["Media Items", formatNumber(data.mediaCount)],
  ];

  return (
    <AdminShell>
      <div>
        <p className="eyebrow">Operator Dashboard</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">Portfolio overview</h1>
        <div className="mt-8 grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(([label, value]) => (
            <div key={label} className="bg-background p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
              <p className="mt-3 font-display text-2xl font-semibold text-ink">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
