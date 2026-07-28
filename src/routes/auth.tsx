import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { claimFirstAdmin } from "@/lib/admin.functions";


export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Operator Login — Farm 360 Ltd" },
      { name: "description", content: "Internal operator portal sign-in." },
    ],
  }),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin" });
    });
  }, [navigate]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
      }
      // Try to claim admin if no admin exists yet (first operator bootstrap).
      try { await claimFirstAdmin(); } catch { /* non-fatal bootstrap */ }
      navigate({ to: "/admin" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteLayout>
      <section className="min-h-[calc(100vh-200px)] bg-bone/40">
        <div className="mx-auto max-w-md px-6 py-20">
          <p className="eyebrow">Operator Portal</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
            {mode === "signin" ? "Sign in" : "Create operator account"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Internal use only. Admin access is granted by Farm 360 operations.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5 border border-rule bg-background p-6">
            {mode === "signup" && (
              <div>
                <label className="eyebrow">Full name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="eyebrow">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            <div>
              <label className="eyebrow">Password</label>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center bg-ink px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-bone disabled:opacity-60"
            >
              {loading ? "…" : mode === "signin" ? "Sign in →" : "Create account →"}
            </button>
            <button
              type="button"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
              className="block w-full text-center font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-ink"
            >
              {mode === "signin" ? "Create account instead" : "Have an account? Sign in"}
            </button>
          </form>

          <p className="mt-6 text-xs text-muted-foreground">
            After your first sign-up, an existing admin must grant your account the admin role.
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
