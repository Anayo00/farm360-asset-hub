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
        ...(p?.cover_image_url ? [{ property: "og:image", content: p.cover_image_url }, { name: "twitter:image", content: p.cover_image_url }] : []),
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
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error instanceof Error ? error.message : String(error)}</div></SiteLayout>,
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
  const stages = ["Land Acquisition", "Clearing", "Planting", "Maintenance", "Harvest Cycle"];
  const activeStageIndex = Math.min(stages.length - 1, Math.floor((project.progress / 100) * stages.length));

  return (
    <SiteLayout>
      {/* Breadcrumb strip */}
      <div className="mx-auto max-w-7xl px-6 pt-8">
        <Link to="/projects" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-forest">
          ← Portfolio
        </Link>
      </div>

      {/* Cinematic hero — full-bleed image with floating asset card */}
      <section className="px-4 pt-6 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep">
          <div className="relative aspect-[16/10] w-full sm:aspect-[21/9]">
            {project.cover_image_url ? (
              <img src={project.cover_image_url} alt={project.name} className="absolute inset-0 h-full w-full object-cover opacity-90" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-forest-deep via-forest to-sage" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/40 to-forest-deep/20" />

            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-6 sm:p-10">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {statusLabel(project.status)}
              </span>
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-white/70 sm:inline">Asset ID · {project.slug}</span>
            </div>

            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">
                {project.location}{project.country ? ` · ${project.country}` : ""}
              </p>
              <h1 className="mt-4 max-w-3xl font-display text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl md:text-6xl">
                {project.name}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                {project.objective}
              </p>
            </div>
          </div>

          {/* Spec bar inside hero card */}
          <div className="grid grid-cols-2 divide-x divide-white/10 border-t border-white/10 bg-forest-deep text-white sm:grid-cols-4">
            <Spec label="Size" value={`${formatNumber(project.size_acres)} ac`} />
            <Spec label="Progress" value={`${project.progress}%`} />
            <Spec label="Stage" value={stages[activeStageIndex] ?? "—"} />
            <Spec label={project.hero_metric_label || "Field Updates"} value={project.hero_metric_value || String(updates.length)} />
          </div>
        </div>
      </section>

      {/* Overview + progress rail */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="eyebrow gold-rule">Asset Overview</h2>
            <p className="mt-6 font-display text-2xl leading-snug tracking-tight text-ink sm:text-3xl">
              {project.description || `${project.name} is structured, instrumented, and reported as a discrete agricultural development asset under Farm 360 management.`}
            </p>
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-3xl border border-rule bg-white p-8">
              <p className="eyebrow">Development Progress</p>
              <div className="mt-6 flex items-end justify-between">
                <span className="font-display text-5xl font-semibold tracking-tight text-forest">{project.progress}%</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Complete</span>
              </div>
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-bone">
                <div className="h-full rounded-full bg-gradient-to-r from-forest to-sage" style={{ width: `${project.progress}%` }} />
              </div>
              <div className="mt-6 h-px w-full bg-rule" />
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium text-ink">{statusLabel(project.status)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="font-medium text-ink">{project.location}{project.country ? `, ${project.country}` : ""}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Land Area</dt>
                  <dd className="font-medium text-ink">{formatNumber(project.size_acres)} acres</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>

      {/* Development stage timeline */}
      <section className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-bone/60 p-8 sm:p-12">
          <div className="flex items-end justify-between">
            <h2 className="eyebrow gold-rule">Development Stage</h2>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
              {stages[activeStageIndex]}
            </span>
          </div>
          <ol className="mt-8 grid gap-3 sm:grid-cols-5">
            {stages.map((s, i) => {
              const done = i < activeStageIndex;
              const active = i === activeStageIndex;
              return (
                <li
                  key={s}
                  className={`rounded-2xl border p-5 transition-colors ${
                    active
                      ? "border-forest bg-forest text-white"
                      : done
                      ? "border-forest/30 bg-forest-soft text-forest"
                      : "border-rule bg-white text-muted-foreground"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-[11px] ${active ? "text-white/70" : done ? "text-forest/70" : "text-muted-foreground"}`}>0{i + 1}</span>
                    {done && <span className="text-forest">✓</span>}
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                  </div>
                  <p className={`mt-3 font-display text-sm font-semibold leading-tight ${active ? "text-white" : done ? "text-forest" : "text-ink"}`}>{s}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Field Updates */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="eyebrow gold-rule">Field Updates</h2>
            <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Recent activity from the site</p>
          </div>
          <span className="hidden rounded-full border border-rule px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
            {updates.length} updates
          </span>
        </div>
        {updates.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-rule bg-white p-10 text-sm text-muted-foreground">No field updates yet.</p>
        ) : (
          <ul className="mt-10 space-y-3">
            {updates.map((u) => (
              <li key={u.id} className="grid grid-cols-12 items-start gap-4 rounded-2xl border border-rule bg-white p-6 transition-colors hover:border-forest/30 hover:bg-forest-soft/40">
                <div className="col-span-4 md:col-span-2">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(u.update_date)}</p>
                </div>
                <div className="col-span-8 md:col-span-2">
                  <span className="inline-flex rounded-full bg-forest-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                    {categoryLabel(u.category)}
                  </span>
                </div>
                <div className="col-span-12 md:col-span-8">
                  <p className="font-display text-base font-semibold text-ink">{u.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{u.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Media */}
      {media.length > 0 && (
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto max-w-7xl rounded-3xl bg-bone/50 p-8 sm:p-12">
            <h2 className="eyebrow gold-rule">Site Media</h2>
            <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Drone, photo, and on-site visuals</p>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {media.map((m) => (
                <figure key={m.id} className="group overflow-hidden rounded-2xl bg-white">
                  <div className="aspect-[4/3] overflow-hidden bg-bone">
                    <img src={m.url} alt={m.caption ?? project.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <figcaption className="flex items-center justify-between px-5 py-4">
                    <span className="text-sm text-ink">{m.caption}</span>
                    <span className="rounded-full bg-bone px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{m.type}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Reports + Verification */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-rule bg-white p-8 sm:p-10 lg:col-span-7">
            <h2 className="eyebrow gold-rule">Reports</h2>
            <p className="mt-4 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Published reports for this asset</p>
            <ul className="mt-8 divide-y divide-rule">
              {reports.length === 0 && <li className="py-6 text-sm text-muted-foreground">No reports published yet.</li>}
              {reports.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-6 py-5">
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold text-ink">{r.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{r.period} · {formatDate(r.published_at)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-forest-deep p-8 text-white sm:p-10 lg:col-span-5">
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative">
              <p className="eyebrow !text-gold">Verification</p>
              <h3 className="mt-4 font-display text-2xl font-semibold leading-tight sm:text-3xl">Physical site visits available</h3>
              <p className="mt-4 text-sm leading-relaxed text-white/70">
                Qualified investors and partners can arrange supervised site visits and meet the assigned project manager on-site.
              </p>
              <Link to="/contact" className="mt-8 inline-flex h-11 items-center rounded-full bg-gold px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-forest-deep transition-transform hover:-translate-y-0.5">
                Request a site visit →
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
    <div className="p-5 sm:p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-2 font-display text-lg font-semibold text-white sm:text-2xl">{value}</p>
    </div>
  );
}
