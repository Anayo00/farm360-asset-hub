import { Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DomainStatusBanner } from "./DomainStatusBanner";

const NAV: ReadonlyArray<{ to: string; label: string; exact?: boolean }> = [
  { to: "/admin", label: "Dashboard", exact: true },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/updates", label: "Field Updates" },
  { to: "/admin/media", label: "Media" },
  { to: "/admin/leads", label: "Leads Pipeline" },
  { to: "/admin/investors", label: "Investors" },
  { to: "/admin/reports", label: "Reports" },
  { to: "/admin/audit", label: "Audit Log" },
  { to: "/admin/domain", label: "Domain" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? ""));
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    router.navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-bone/30">
      <DomainStatusBanner />
      <header className="border-b border-rule bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center bg-forest text-bone font-display text-[12px] font-semibold">F</span>
              <span className="font-display text-sm font-semibold text-ink">Farm 360 · Operator</span>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">{email}</span>
            <button onClick={signOut} className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-forest">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl gap-8 px-6 py-8">
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="space-y-1">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.exact }}
                className="block border-l-2 border-transparent px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-forest"
                activeProps={{ className: "block border-l-2 border-forest bg-background px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-forest" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
