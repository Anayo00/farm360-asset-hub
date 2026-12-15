import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatDate } from "@/lib/format";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights & Reports — Farm 360 Ltd" },
      { name: "description", content: "Research, market analysis, and portfolio reporting on structured agricultural asset development across Africa from Farm 360." },
      { property: "og:title", content: "Insights & Reports — Farm 360 Ltd" },
      { property: "og:description", content: "Research and quarterly reporting on agricultural assets across Africa." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/insights" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/insights" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(insightsQuery),
  component: Insights,
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed: {error instanceof Error ? error.message : String(error)}</div></SiteLayout>,
  notFoundComponent: () => <SiteLayout><div className="p-12">Not found.</div></SiteLayout>,
});

const insightsQuery = {
  queryKey: ["insights"],
  queryFn: async () => {
    const [insights, reports] = await Promise.all([
      supabase.from("insights").select("*").eq("is_published", true).order("published_at", { ascending: false }),
      supabase.from("reports").select("*").order("published_at", { ascending: false }),
    ]);
    return { insights: insights.data ?? [], reports: reports.data ?? [] };
  },
};

function Insights() {
  const { data } = useSuspenseQuery(insightsQuery);
  const [featured, ...rest] = data.insights;

  return (
    <SiteLayout>
      {/* Hero */}
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-20 text-white sm:px-14 sm:py-24">
          <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
          <div className="relative max-w-3xl">
            <p className="eyebrow !text-gold">Insights & Reports</p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              Research and reporting on African agricultural assets.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              Portfolio briefs, valuation frameworks, and market analysis published for institutional partners and long-cycle capital.
            </p>
          </div>
        </div>
      </section>

      {/* Featured insight */}
      {featured && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex items-end justify-between">
            <h2 className="eyebrow gold-rule">Featured Research</h2>
            <Link to="/insights/farmland-returns" className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-forest hover:text-forest-deep sm:inline">
              All research →
            </Link>
          </div>
          <Link
            to="/insights/farmland-returns"
            className="group mt-8 grid overflow-hidden rounded-3xl border border-rule bg-white transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_30px_80px_-30px_rgba(15,93,49,0.3)] lg:grid-cols-12"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-bone lg:col-span-6 lg:aspect-auto">
              {featured.cover_image_url ? (
                <img src={featured.cover_image_url} alt={featured.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-forest via-sage to-forest-deep" />
              )}
              <span className="absolute left-6 top-6 rounded-full bg-gold px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest-deep">
                Featured
              </span>
            </div>
            <div className="flex flex-col justify-center gap-6 p-10 sm:p-14 lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-forest-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                  {featured.category}
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">{formatDate(featured.published_at)}</span>
              </div>
              <h3 className="font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
                {featured.title}
              </h3>
              <p className="text-base leading-relaxed text-muted-foreground">{featured.excerpt}</p>
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-forest">
                Read insight <span className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        </section>
      )}

      {/* Research grid */}
      {rest.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <h2 className="eyebrow gold-rule">Latest Research</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((i) => (
              <article
                key={i.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-rule bg-white transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.2)]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-bone">
                  {i.cover_image_url && (
                    <img src={i.cover_image_url} alt={i.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-forest-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                      {i.category}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{formatDate(i.published_at)}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-snug text-ink">{i.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{i.excerpt}</p>
                  <span className="mt-auto pt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-forest">
                    Read →
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Published reports */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-bone/60 p-8 sm:p-14">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="eyebrow gold-rule">Published Reports</h2>
              <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Quarterly and monthly asset reporting.
              </p>
            </div>
            <span className="hidden rounded-full border border-rule bg-white px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">
              {data.reports.length} reports
            </span>
          </div>

          {data.reports.length === 0 ? (
            <p className="mt-10 rounded-2xl border border-dashed border-rule bg-white p-10 text-sm text-muted-foreground">
              No reports published yet.
            </p>
          ) : (
            <ul className="mt-10 space-y-3">
              {data.reports.map((r) => (
                <li
                  key={r.id}
                  className="group grid grid-cols-12 items-start gap-4 rounded-2xl border border-transparent bg-white p-6 transition-colors hover:border-forest/30"
                >
                  <div className="col-span-4 md:col-span-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                      {formatDate(r.published_at)}
                    </span>
                  </div>
                  <div className="col-span-8 md:col-span-2">
                    <span className="inline-flex rounded-full bg-forest-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                      {r.period}
                    </span>
                  </div>
                  <div className="col-span-12 md:col-span-7">
                    <p className="font-display text-base font-semibold text-ink">{r.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
                  </div>
                  <div className="col-span-12 flex md:col-span-1 md:justify-end">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-forest transition-transform group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-10 text-white sm:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="eyebrow !text-gold">Reporting Access</p>
              <h3 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Request the full reporting stream.
              </h3>
            </div>
            <Link to="/contact" className="inline-flex h-12 items-center rounded-full bg-gold px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-forest-deep transition-transform hover:-translate-y-0.5">
              Contact our team →
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
