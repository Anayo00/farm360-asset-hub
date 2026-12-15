import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber, statusLabel } from "@/lib/format";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projects — Farm 360 Ltd" },
      { name: "description", content: "Active agricultural development projects under management by Farm 360 — verified land, plantations, and operational infrastructure across Africa." },
      { property: "og:title", content: "Active Agricultural Projects — Farm 360" },
      { property: "og:description", content: "Structured, reportable agricultural development assets currently under management across Africa." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/projects" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/projects" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQuery),
  component: Projects,
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error instanceof Error ? error.message : String(error)}</div></SiteLayout>,
  notFoundComponent: () => <SiteLayout><div className="p-12">Not found.</div></SiteLayout>,
});

const projectsQuery = {
  queryKey: ["projects-all"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("id,name,slug,location,country,size_acres,status,progress,cover_image_url,objective")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};

function Projects() {
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const totalAcres = projects.reduce((sum, p) => sum + (p.size_acres ?? 0), 0);
  const activeCount = projects.filter((p) => p.status !== "planning").length;
  const avgProgress = projects.length ? Math.round(projects.reduce((s, p) => s + (p.progress ?? 0), 0) / projects.length) : 0;

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-16 text-white sm:px-14 sm:py-24">
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-gold/15 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-sage/20 blur-3xl" />
          <div className="relative">
            <p className="eyebrow !text-gold">Portfolio</p>
            <h1 className="mt-6 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Structured agricultural assets under active development.
            </h1>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Each project is a discrete, reportable development asset — with verified land, documented agronomy, on-site management, and monthly field reporting.
            </p>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-white/10 pt-8">
              <Stat label="Total Land" value={`${formatNumber(totalAcres)} ac`} />
              <Stat label="Active Assets" value={String(activeCount)} />
              <Stat label="Avg. Progress" value={`${avgProgress}%`} />
            </div>
          </div>
        </div>
      </section>

      {/* Portfolio list */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="eyebrow gold-rule">Live Assets</h2>
          <span className="hidden rounded-full border border-rule px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
            {projects.length} projects
          </span>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-2">
          {projects.map((p) => (
            <li key={p.id}>
              <Link
                to="/projects/$slug"
                params={{ slug: p.slug }}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-rule bg-white transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.25)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-bone">
                  {p.cover_image_url && (
                    <img
                      src={p.cover_image_url}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                    />
                  )}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest backdrop-blur">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                      {statusLabel(p.status)}
                    </span>
                    <span className="rounded-full bg-forest-deep/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-white backdrop-blur">
                      {formatNumber(p.size_acres)} ac
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    {p.location}{p.country ? ` · ${p.country}` : ""}
                  </p>
                  <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">{p.name}</h3>
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.objective}</p>

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Progress</span>
                      <span className="font-mono text-[12px] text-ink">{p.progress}%</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bone">
                      <div className="h-full rounded-full bg-gradient-to-r from-forest to-sage" style={{ width: `${p.progress}%` }} />
                    </div>
                    <div className="mt-5 flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-forest">View asset</span>
                      <span className="text-forest transition-transform group-hover:translate-x-1">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {projects.length === 0 && (
          <p className="mt-10 rounded-2xl border border-dashed border-rule bg-white p-10 text-sm text-muted-foreground">
            No projects published yet.
          </p>
        )}
      </section>
    </SiteLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">{value}</p>
    </div>
  );
}
