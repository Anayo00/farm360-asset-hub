import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

const url = "https://farm360-asset-hub.lovable.app/insights/farmland-returns";
const title = "Agricultural Asset Returns in West Africa: A Valuation Framework";
const description =
  "How farmland and plantation assets in West Africa generate returns — a valuation framework comparing land development, cash flows, and risk against traditional asset classes.";

export const Route = createFileRoute("/insights/farmland-returns")({
  head: () => ({
    meta: [
      { title: `${title} — Farm 360` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: url },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description,
          author: { "@type": "Organization", name: "Farm 360 Ltd" },
          publisher: { "@type": "Organization", name: "Farm 360 Ltd" },
          url,
        }),
      },
    ],
  }),
  component: FarmlandReturns,
});

function FarmlandReturns() {
  return (
    <SiteLayout>
      <article>
        {/* Hero */}
        <section className="px-4 pt-10 sm:px-6">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-20 text-white sm:px-14 sm:py-28">
            <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
            <div className="relative">
              <Link to="/insights" className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold hover:text-white">
                ← Insights
              </Link>
              <div className="mt-6 flex items-center gap-3">
                <span className="rounded-full bg-gold px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest-deep">
                  Valuation Framework
                </span>
                <span className="font-mono text-[11px] text-white/60">Research · 2025</span>
              </div>
              <h1 className="mt-8 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                {title}
              </h1>
              <p className="mt-8 max-w-3xl text-base leading-relaxed text-white/75 sm:text-lg">
                Farmland in West Africa is one of the few real assets that combines land appreciation,
                biological growth, and managed cash flow inside a single, physically verifiable unit. This
                framework outlines how Farm 360 underwrites those returns and how they compare with
                traditional asset classes.
              </p>
            </div>
          </div>
        </section>

        {/* Key metrics */}
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
          <div className="grid gap-px overflow-hidden rounded-3xl bg-rule sm:grid-cols-3">
            {[
              ["Return Components", "3"],
              ["Cycle Horizon", "5–15 yrs"],
              ["Reporting Cadence", "Monthly"],
            ].map(([k, v]) => (
              <div key={k} className="bg-white p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{k}</p>
                <p className="mt-3 font-display text-3xl font-semibold text-forest">{v}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Body — magazine layout */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12">
            <aside className="hidden lg:col-span-3 lg:block">
              <div className="sticky top-32 rounded-2xl border border-rule bg-white p-6">
                <p className="eyebrow gold-rule">Contents</p>
                <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
                  <li><a href="#why" className="hover:text-forest">Why farmland is different</a></li>
                  <li><a href="#components" className="hover:text-forest">Three return components</a></li>
                  <li><a href="#profile" className="hover:text-forest">Cash-flow profile</a></li>
                  <li><a href="#compare" className="hover:text-forest">Vs. traditional assets</a></li>
                  <li><a href="#underwriting" className="hover:text-forest">Farm 360 underwriting</a></li>
                </ul>
              </div>
            </aside>

            <div className="space-y-14 lg:col-span-9">
              <section id="why">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Why farmland behaves differently</h2>
                <p className="mt-5 text-base leading-relaxed text-foreground/90">
                  Equities and bonds price daily on sentiment and rates. Farmland prices on land scarcity,
                  production cycles, and infrastructure. Across West Africa — and Nigeria specifically — arable
                  land with verified title and reliable water is structurally undersupplied relative to
                  food, feed, and export demand. That supply constraint is the foundation of long-cycle
                  returns.
                </p>
              </section>

              <section id="components">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">The three return components</h2>
                <div className="mt-8 grid gap-5 md:grid-cols-3">
                  {[
                    ["01", "Land Appreciation", "Verified-title agricultural land tends to revalue as access, infrastructure, and surrounding development improve — slow and reliable."],
                    ["02", "Biological Growth", "Plantation systems compound value as canopies mature — the asset itself grows on the balance sheet."],
                    ["03", "Operating Cash Flow", "Managed agronomy produces recurring harvest cash flow with multi-year visibility."],
                  ].map(([n, t, b]) => (
                    <div key={n} className="rounded-2xl border border-rule bg-white p-6">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] text-muted-foreground">{n}</span>
                        <span className="h-1 w-8 rounded-full bg-gold" />
                      </div>
                      <h3 className="mt-5 font-display text-lg font-semibold text-forest">{t}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section id="profile">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Cash-flow profile by stage</h2>
                <ol className="mt-8 space-y-3">
                  {[
                    ["Years 0–2 · Acquisition & Development", "Capital deployed into land, clearing, planting, and infrastructure. No yield; value accretion is in the asset itself."],
                    ["Years 2–5 · Establishment", "Early production for short-cycle crops; canopy and root development for tree crops. Cash flow begins to offset operating cost."],
                    ["Years 5+ · Maturity", "Stabilised harvest cash flow with documented agronomy. The compounding return component is most visible here."],
                  ].map(([t, b], i) => (
                    <li key={t} className="grid grid-cols-12 items-start gap-4 rounded-2xl border border-rule bg-white p-6">
                      <div className="col-span-2 md:col-span-1">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-forest text-white font-mono text-[11px]">0{i + 1}</span>
                      </div>
                      <div className="col-span-10 md:col-span-11">
                        <p className="font-display text-base font-semibold text-ink">{t}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section id="compare">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Comparing against traditional asset classes</h2>
                <p className="mt-5 text-base leading-relaxed text-foreground/90">
                  Public equities offer liquidity and daily mark-to-market but correlate to global cycles.
                  Investment-grade bonds offer income but no real-asset backing. Farmland sits between
                  them: less liquid than either, but uncorrelated to public markets and backed by physical,
                  inspectable land. For long-cycle capital, that trade-off is the point — not a flaw.
                </p>
              </section>

              <section id="underwriting">
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">How Farm 360 underwrites a project</h2>
                <p className="mt-5 text-base leading-relaxed text-foreground/90">
                  Every project is treated as a discrete asset. We start with title verification and
                  soil/water suitability, then overlay a documented production system, build the
                  operational infrastructure, and report monthly from the field. The framework above is
                  what we use to size each component of return for the asset before it is structured.
                </p>
              </section>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-forest-deep p-10 text-white sm:p-14">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="eyebrow !text-gold">Continue</p>
                <h3 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  Request the full valuation framework.
                </h3>
                <p className="mt-3 text-sm text-white/70">
                  Qualified investors and partners can request the long-form document and arrange a supervised site visit.
                </p>
              </div>
              <Link to="/contact" className="inline-flex h-12 items-center rounded-full bg-gold px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-forest-deep transition-transform hover:-translate-y-0.5">
                Contact our team →
              </Link>
            </div>
          </div>
        </section>
      </article>
    </SiteLayout>
  );
}
