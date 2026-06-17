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
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error.message}</div></SiteLayout>,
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

  return (
    <SiteLayout>
      <section className="border-b border-rule bg-bone/40">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">Projects</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Structured agricultural assets under development.
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Each project is a discrete, reportable development asset — with documented progress, on-site management, and quarterly reporting.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="eyebrow">Portfolio</h2>
          <ul className="mt-6 divide-y divide-rule border-y border-rule">
            {projects.map((p) => (
              <li key={p.id}>
                <Link
                  to="/projects/$slug"
                  params={{ slug: p.slug }}
                  className="group grid grid-cols-12 items-center gap-6 py-8 transition-colors hover:bg-bone/30"
                >
                  <div className="col-span-12 md:col-span-3">
                    <div className="aspect-[4/3] overflow-hidden bg-bone">
                      {p.cover_image_url && (
                        <img src={p.cover_image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                      )}
                    </div>
                  </div>
                  <div className="col-span-12 md:col-span-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{p.location}{p.country ? ` · ${p.country}` : ""}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-ink">{p.name}</h3>
                    <p className="mt-2 max-w-xl text-sm text-muted-foreground">{p.objective}</p>
                  </div>
                  <div className="col-span-12 md:col-span-3">
                    <div className="flex items-center justify-between border-y border-rule py-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Size</span>
                      <span className="font-display text-base font-semibold text-ink">{formatNumber(p.size_acres)} ac</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-rule py-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Status</span>
                      <span className="font-display text-base font-semibold text-ink">{statusLabel(p.status)}</span>
                    </div>
                    <div className="flex items-center justify-between py-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Progress</span>
                      <span className="font-mono text-[12px] text-ink">{p.progress}%</span>
                    </div>
                    <div className="h-px w-full bg-rule">
                      <div className="h-px bg-ink" style={{ width: `${p.progress}%` }} />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteLayout>
  );
}
