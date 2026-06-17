import { createFileRoute } from "@tanstack/react-router";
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
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed: {error.message}</div></SiteLayout>,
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
  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">Insights & Reports</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
            Research and reporting on agricultural assets.
          </h1>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="eyebrow">Research</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {data.insights.map((i) => (
              <article key={i.id} className="border border-rule bg-background">
                <div className="aspect-[16/10] overflow-hidden bg-bone">
                  {i.cover_image_url && <img src={i.cover_image_url} alt={i.title} loading="lazy" className="h-full w-full object-cover" />}
                </div>
                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between">
                    <span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">{i.category}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{formatDate(i.published_at)}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold leading-snug text-ink">{i.title}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{i.excerpt}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bone/40">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <p className="eyebrow">Published Reports</p>
          <ul className="mt-8 divide-y divide-rule border-y border-rule">
            {data.reports.length === 0 && <li className="py-8 text-sm text-muted-foreground">No reports published yet.</li>}
            {data.reports.map((r) => (
              <li key={r.id} className="grid grid-cols-12 gap-4 py-6">
                <div className="col-span-12 md:col-span-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{formatDate(r.published_at)}</span>
                </div>
                <div className="col-span-12 md:col-span-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{r.period}</span>
                </div>
                <div className="col-span-12 md:col-span-8">
                  <p className="font-display text-base font-semibold text-ink">{r.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </SiteLayout>
  );
}
