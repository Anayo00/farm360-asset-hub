import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber, formatDate, statusLabel, categoryLabel } from "@/lib/format";

const projectQuery = (slug: string) =>
  queryOptions({
    queryKey: ["project", slug],
    queryFn: async () => {
      const { data: project, error } = await supabase
        .from("projects")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!project) throw notFound();
      const [updates, reports, media] = await Promise.all([
        supabase.from("project_updates").select("*").eq("project_id", project.id).order("update_date", { ascending: false }),
        supabase.from("reports").select("*").eq("project_id", project.id).order("published_at", { ascending: false }),
        supabase.from("media").select("*").eq("project_id", project.id).order("created_at", { ascending: false }),
      ]);
      return { project, updates: updates.data ?? [], reports: reports.data ?? [], media: media.data ?? [] };
    },
  });

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(projectQuery(params.slug)),
  head: ({ params, loaderData }) => {
    const p = (loaderData as { project?: { name?: string; location?: string; country?: string; objective?: string; size_acres?: number; cover_image_url?: string | null } } | undefined)?.project;
    const name = p?.name ?? "Project";
    const where = [p?.location, p?.country].filter(Boolean).join(", ");
    const descBase =
      p?.objective?.trim() ||
      `${name} is a structured agricultural development asset under management by Farm 360${where ? ` in ${where}` : ""}.`;
    const description = (descBase.length < 80
      ? `${descBase} ${p?.size_acres ? `${p.size_acres} acres under development.` : ""} Verified land, managed agronomy, monthly field reporting.`
      : descBase
    ).slice(0, 158);
    const url = `https://farm360-asset-hub.lovable.app/projects/${params.slug}`;
    return {
      meta: [
        { title: `${name} — Farm 360 Project` },
        { name: "description", content: description },
        { property: "og:title", content: `${name} — Farm 360 Project` },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(p?.cover_image_url ? [{ property: "og:image", content: p.cover_image_url }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Place",
                name,
                description,
                url,
                ...(p.cover_image_url ? { image: p.cover_image_url } : {}),
                address: where
                  ? { "@type": "PostalAddress", addressLocality: p.location, addressCountry: p.country ?? "NG" }
                  : undefined,
              }),
            },
          ]
        : undefined,
    };
  },
  component: ProjectDetail,
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error.message}</div></SiteLayout>,
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-6 py-32 text-center">
        <p className="eyebrow">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold text-ink">Project not found</h1>
        <Link to="/projects" className="mt-8 inline-flex font-mono text-[11px] uppercase tracking-[0.16em] text-ink underline">← All projects</Link>
      </div>
    </SiteLayout>
  ),
});

function ProjectDetail() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(projectQuery(slug));
  const { project, updates, reports, media } = data;

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 pt-12">
          <Link to="/projects" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-ink">← All projects</Link>
        </div>
        <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-8 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">{project.location}{project.country ? ` · ${project.country}` : ""}</p>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">{project.name}</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">{project.objective}</p>
            {project.description && (
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground/90">{project.description}</p>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden bg-bone">
              {project.cover_image_url && (
                <img src={project.cover_image_url} alt={project.name} className="h-full w-full object-cover" />
              )}
            </div>
          </div>
        </div>

        {/* Spec bar */}
        <div className="border-t border-rule bg-bone/40">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-rule sm:grid-cols-4">
            <Spec label="Size" value={`${formatNumber(project.size_acres)} ac`} />
            <Spec label="Status" value={statusLabel(project.status)} />
            <Spec label="Progress" value={`${project.progress}%`} />
            <Spec label={project.hero_metric_label || "Updates"} value={project.hero_metric_value || String(updates.length)} />
          </div>
        </div>
      </section>

      {/* Development stage */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="eyebrow">Development Stage</p>
          <div className="mt-6 grid grid-cols-2 gap-px bg-rule md:grid-cols-5">
            {["Land Acquisition", "Clearing", "Planting", "Maintenance", "Harvest Cycle"].map((s, i) => {
              const active = (project.progress / 100) * 5 > i;
              return (
                <div key={s} className={`p-5 ${active ? "bg-ink text-bone" : "bg-background text-ink"}`}>
                  <p className={`font-mono text-[11px] ${active ? "text-bone/60" : "text-muted-foreground"}`}>0{i + 1}</p>
                  <p className="mt-2 font-display text-sm font-semibold">{s}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Field Updates */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow">Field Updates</p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-ink">Recent activity from the site</h2>
            </div>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">{updates.length} updates</span>
          </div>
          {updates.length === 0 ? (
            <p className="mt-8 text-sm text-muted-foreground">No field updates yet.</p>
          ) : (
            <ul className="mt-8 divide-y divide-rule border-y border-rule">
              {updates.map((u) => (
                <li key={u.id} className="grid grid-cols-12 gap-6 py-6">
                  <div className="col-span-3 md:col-span-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(u.update_date)}</p>
                  </div>
                  <div className="col-span-9 md:col-span-3">
                    <span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">{categoryLabel(u.category)}</span>
                  </div>
                  <div className="col-span-12 md:col-span-7">
                    <p className="font-display text-base font-semibold text-ink">{u.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{u.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Media */}
      {media.length > 0 && (
        <section className="border-b border-rule bg-bone/40">
          <div className="mx-auto max-w-7xl px-6 py-16">
            <p className="eyebrow">Site Media</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink">Drone, photo, and on-site visuals</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {media.map((m) => (
                <figure key={m.id} className="border border-rule bg-background">
                  <div className="aspect-[4/3] overflow-hidden bg-bone">
                    <img src={m.url} alt={m.caption ?? project.name} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                  <figcaption className="flex items-center justify-between px-4 py-3">
                    <span className="text-sm text-ink">{m.caption}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{m.type}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reports + Verification */}
      <section className="border-b border-rule">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="eyebrow">Reports</p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-ink">Published reports for this asset</h2>
            <ul className="mt-6 divide-y divide-rule border-y border-rule">
              {reports.length === 0 && <li className="py-6 text-sm text-muted-foreground">No reports published yet.</li>}
              {reports.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-5">
                  <div>
                    <p className="font-display text-base font-semibold text-ink">{r.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
                  </div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{r.period} · {formatDate(r.published_at)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <div className="border border-ink bg-ink p-6 text-bone">
              <p className="eyebrow !text-bone/50">Verification</p>
              <h3 className="mt-3 font-display text-xl font-semibold">Physical site visits available</h3>
              <p className="mt-3 text-sm text-bone/70">
                Qualified investors and partners can arrange supervised site visits and meet the assigned project manager.
              </p>
              <Link to="/contact" className="mt-6 inline-flex h-10 items-center bg-bone px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">
                Request a site visit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}
