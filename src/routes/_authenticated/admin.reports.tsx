import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { uploadToMedia } from "@/lib/upload";
import { generateMonthlyReport } from "@/lib/report-pdf";
import { logAudit } from "@/lib/audit";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/reports")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminReports,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

type Project = { id: string; name: string; slug: string; location: string; country: string | null; size_acres: number; status: string; progress: number; objective: string | null };
type Report = { id: string; project_id: string | null; title: string | null; summary: string | null; period: string | null; period_label: string | null; pdf_url: string | null; published_at: string; sent_at: string | null; sent_to_count: number; is_public: boolean };

const q = {
  queryKey: ["admin-reports"],
  queryFn: async () => {
    const [reports, projects] = await Promise.all([
      supabase.from("reports").select("*").order("published_at", { ascending: false }),
      supabase.from("projects").select("id,name,slug,location,country,size_acres,status,progress,objective").order("name"),
    ]);
    return { reports: (reports.data ?? []) as Report[], projects: (projects.data ?? []) as Project[] };
  },
};

function AdminReports() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<{ kind: "idle" | "ok" | "err"; msg?: string }>({ kind: "idle" });

  useEffect(() => {
    const ch = supabase
      .channel("admin-reports-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "reports" }, () => {
        qc.invalidateQueries({ queryKey: ["admin-reports"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);

  const [form, setForm] = useState({
    project_id: "",
    period_label: defaultPeriod(),
    summary: "",
    is_public: true,
  });

  async function generate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      const project = data.projects.find((p) => p.id === form.project_id);
      if (!project) throw new Error("Select a project");

      // Pull updates in the period (last 60 days)
      const since = new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10);
      const { data: updates } = await supabase
        .from("project_updates")
        .select("update_date,title,category,description")
        .eq("project_id", project.id)
        .gte("update_date", since)
        .order("update_date", { ascending: false });

      const { blob, filename } = generateMonthlyReport({
        periodLabel: form.period_label,
        project,
        updates: updates ?? [],
        summary: form.summary,
      });

      const file = new File([blob], filename, { type: "application/pdf" });
      const url = await uploadToMedia(file, "reports");

      const title = `${project.name} · Monthly Report · ${form.period_label}`;
      const insert = await supabase.from("reports").insert({
        project_id: project.id,
        title,
        summary: form.summary || null,
        period: form.period_label,
        period_label: form.period_label,
        pdf_url: url,
        month: form.period_label,
        is_public: form.is_public,
      } as never).select("id").single();

      if (insert.error) throw insert.error;

      await logAudit("report.generate", "report", insert.data.id, `Generated ${title}`, { project_id: project.id, period: form.period_label });

      setOpen(false);
      setForm({ project_id: "", period_label: defaultPeriod(), summary: "", is_public: true });
      qc.invalidateQueries({ queryKey: ["admin-reports"] });
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : String(e2));
    } finally {
      setBusy(false);
    }
  }

  async function sendReport(r: Report) {
    setEmailStatus({ kind: "idle" });
    // Fetch all investor recipients
    const { data: investors, error } = await supabase
      .from("investors")
      .select("name,email")
      .not("email", "is", null);
    if (error) { setEmailStatus({ kind: "err", msg: error.message }); return; }
    const recipients = (investors ?? []).filter((i) => i.email);
    if (recipients.length === 0) {
      setEmailStatus({ kind: "err", msg: "No investors with email addresses to send to." });
      return;
    }

    try {
      let sent = 0;
      for (const inv of recipients) {
        const res = await fetch("/lovable/email/transactional/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token ?? ""}`,
          },
          body: JSON.stringify({
            templateName: "monthly-report",
            recipientEmail: inv.email,
            idempotencyKey: `report-${r.id}-${inv.email}`,
            templateData: {
              name: inv.name ?? "Investor",
              reportTitle: r.title ?? "Farm 360 Monthly Report",
              periodLabel: r.period_label ?? r.period ?? "",
              summary: r.summary ?? "",
              pdfUrl: r.pdf_url ?? "",
            },
          }),
        });
        if (res.ok) sent++;
      }
      await supabase.from("reports").update({ sent_at: new Date().toISOString(), sent_to_count: sent } as never).eq("id", r.id);
      await logAudit("report.send", "report", r.id, `Sent to ${sent} investors`, { count: sent });
      setEmailStatus({ kind: "ok", msg: `Queued ${sent} email${sent === 1 ? "" : "s"}.` });
      qc.invalidateQueries({ queryKey: ["admin-reports"] });
    } catch (e) {
      setEmailStatus({ kind: "err", msg: e instanceof Error ? e.message : "Send failed. Make sure email is configured." });
    }
  }

  async function remove(r: Report) {
    if (!confirm("Delete this report?")) return;
    await supabase.from("reports").delete().eq("id", r.id);
    await logAudit("report.delete", "report", r.id, `Deleted ${r.title ?? "report"}`);
    qc.invalidateQueries({ queryKey: ["admin-reports"] });
  }

  return (
    <AdminShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Reports · Monthly PDFs</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Investor Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">Generate branded monthly PDF reports and dispatch them to investors.</p>
        </div>
        <button onClick={() => setOpen(true)} className="h-10 bg-forest px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone hover:bg-forest-deep">
          + Generate Monthly Report
        </button>
      </div>

      {emailStatus.kind !== "idle" && (
        <div className={`mt-4 border px-4 py-3 text-sm ${emailStatus.kind === "ok" ? "border-forest bg-forest-soft text-forest-deep" : "border-destructive/40 bg-destructive/5 text-destructive"}`}>
          {emailStatus.msg}
        </div>
      )}

      <div className="mt-8 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-rule bg-bone/40">
            <tr className="text-left">
              <Th>Period</Th><Th>Title</Th><Th>Published</Th><Th>PDF</Th><Th>Visibility</Th><Th>Delivery</Th><Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {data.reports.map((r) => (
              <tr key={r.id} className="border-b border-rule">
                <Td><span className="font-mono text-[11px] text-ink">{r.period_label ?? r.period ?? "—"}</span></Td>
                <Td className="max-w-[260px]"><p className="font-display font-semibold text-ink">{r.title}</p><p className="text-xs text-muted-foreground">{r.summary?.slice(0, 80)}</p></Td>
                <Td>{formatDate(r.published_at)}</Td>
                <Td>{r.pdf_url ? <a className="font-mono text-[11px] uppercase text-forest hover:underline" href={r.pdf_url} target="_blank" rel="noreferrer">Open PDF ↗</a> : <span className="text-xs text-muted-foreground">—</span>}</Td>
                <Td>{r.is_public ? <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-forest">Public</span> : <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Private</span>}</Td>
                <Td>{r.sent_at ? <span className="font-mono text-[11px] text-ink">{r.sent_to_count} sent · {formatDate(r.sent_at)}</span> : <span className="text-xs text-muted-foreground">Not sent</span>}</Td>
                <Td>
                  <div className="flex gap-3">
                    <button onClick={() => sendReport(r)} className="font-mono text-[11px] uppercase text-forest hover:underline">Send →</button>
                    <button onClick={() => remove(r)} className="font-mono text-[11px] uppercase text-destructive">Delete</button>
                  </div>
                </Td>
              </tr>
            ))}
            {data.reports.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-muted-foreground">No reports yet. Generate your first monthly report.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 sm:p-10" onClick={() => setOpen(false)}>
          <form onSubmit={generate} onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl space-y-5 border border-rule bg-background p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="eyebrow">Generate Report</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-ink">Monthly Investor PDF</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="font-mono text-[11px] uppercase text-muted-foreground">Close ✕</button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="eyebrow">Project *</label>
                <select required value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })} className={inp}>
                  <option value="">Select a project…</option>
                  {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="eyebrow">Reporting Period *</label>
                <input required value={form.period_label} onChange={(e) => setForm({ ...form, period_label: e.target.value })} className={inp} placeholder="e.g. October 2026" />
              </div>
            </div>

            <div>
              <label className="eyebrow">Executive Summary</label>
              <textarea rows={5} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className={inp} placeholder="Production highlights, milestones, and forward outlook for this reporting period." />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
              Visible on public Insights page
            </label>

            {err && <p className="text-sm text-destructive">{err}</p>}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setOpen(false)} className="h-10 border border-rule px-4 font-mono text-[11px] uppercase tracking-[0.16em]">Cancel</button>
              <button disabled={busy} className="h-10 bg-forest px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone hover:bg-forest-deep disabled:opacity-60">
                {busy ? "Generating PDF…" : "Generate & Save PDF"}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}

function defaultPeriod() {
  const d = new Date();
  d.setDate(1); d.setMonth(d.getMonth() - 1);
  return d.toLocaleString("en-GB", { month: "long", year: "numeric" });
}

const inp = "mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-forest focus:outline-none";
function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</th>; }
function Td({ children, className }: { children: React.ReactNode; className?: string }) { return <td className={`px-4 py-3 align-top ${className ?? ""}`}>{children}</td>; }
