import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/investors")({
  loader: ({ context }) => context.queryClient.ensureQueryData(q),
  component: AdminInvestors,
  errorComponent: ({ error }) => <AdminShell><div>Failed: {error instanceof Error ? error.message : String(error)}</div></AdminShell>,
  notFoundComponent: () => <AdminShell><div>Not found.</div></AdminShell>,
});

const q = {
  queryKey: ["admin-investors"],
  queryFn: async () => {
    const [inv, projects] = await Promise.all([
      supabase.from("investors").select("*, projects(name)").order("created_at", { ascending: false }),
      supabase.from("projects").select("id,name"),
    ]);
    return { investors: inv.data ?? [], projects: projects.data ?? [] };
  },
};

function AdminInvestors() {
  const { data } = useSuspenseQuery(q);
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const row = {
      name: String(fd.get("name") || ""),
      email: String(fd.get("email") || "") || null,
      phone: String(fd.get("phone") || "") || null,
      investment_type: String(fd.get("investment_type") || "") || null,
      amount: fd.get("amount") ? Number(fd.get("amount")) : null,
      project_id: String(fd.get("project_id") || "") || null,
      status: String(fd.get("status") || "prospect"),
      notes: String(fd.get("notes") || "") || null,
    };
    const { error } = await supabase.from("investors").insert(row);
    if (error) { setErr(error.message); return; }
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["admin-investors"] });
  }

  return (
    <AdminShell>
      <div className="flex items-end justify-between">
        <div>
          <p className="eyebrow">Investors</p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink">Investor Management</h1>
        </div>
        <button onClick={() => setOpen((v) => !v)} className="h-10 bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone">
          {open ? "Cancel" : "+ New Investor"}
        </button>
      </div>

      {open && (
        <form onSubmit={create} className="mt-6 border border-rule bg-background p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Input name="name" label="Name" required />
            <Input name="email" label="Email" type="email" />
            <Input name="phone" label="Phone" />
            <Input name="investment_type" label="Investment type" />
            <Input name="amount" label="Amount (USD)" type="number" />
            <div>
              <label className="eyebrow">Project</label>
              <select name="project_id" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
                <option value="">— None —</option>
                {data.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="eyebrow">Status</label>
              <select name="status" className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm">
                <option value="prospect">Prospect</option>
                <option value="committed">Committed</option>
                <option value="funded">Funded</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="eyebrow">Notes</label>
            <textarea name="notes" rows={2} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm" />
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <button className="h-10 bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone">Save investor</button>
        </form>
      )}

      <div className="mt-8 overflow-x-auto border border-rule bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-rule bg-bone/50 text-left">
            <tr>
              <Th>Name</Th><Th>Email</Th><Th>Type</Th><Th>Amount</Th><Th>Project</Th><Th>Status</Th>
            </tr>
          </thead>
          <tbody>
            {data.investors.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-sm text-muted-foreground">No investors yet.</td></tr>
            )}
            {data.investors.map((i) => (
              <tr key={i.id} className="border-b border-rule">
                <Td><span className="font-display font-semibold text-ink">{i.name}</span></Td>
                <Td>{i.email}</Td>
                <Td>{i.investment_type}</Td>
                <Td>{i.amount ? `$${formatNumber(Number(i.amount))}` : "—"}</Td>
                <Td>{(i as { projects?: { name?: string } }).projects?.name ?? "—"}</Td>
                <Td><span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase">{i.status}</span></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}

function Input({ name, label, type = "text", required }: { name: string; label: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="eyebrow">{label}{required && " *"}</label>
      <input name={name} type={type} required={required} className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none" />
    </div>
  );
}
function Th({ children }: { children: React.ReactNode }) { return <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{children}</th>; }
function Td({ children }: { children: React.ReactNode }) { return <td className="px-4 py-3 align-middle">{children}</td>; }
