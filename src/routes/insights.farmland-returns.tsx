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
        <section className="border-b border-rule">
          <div className="mx-auto max-w-3xl px-6 py-20">
            <p className="eyebrow">Insight · Valuation Framework</p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
            <p className="mt-8 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Farmland in West Africa is one of the few real assets that combines land appreciation,
              biological growth, and managed cash flow inside a single, physically verifiable unit. This
              framework outlines how Farm 360 underwrites those returns and how they compare with
              traditional asset classes.
            </p>
          </div>
        </section>

        <section className="border-b border-rule">
          <div className="mx-auto max-w-3xl space-y-10 px-6 py-16 text-base leading-relaxed text-foreground/90">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Why farmland behaves differently</h2>
              <p className="mt-4">
                Equities and bonds price daily on sentiment and rates. Farmland prices on land scarcity,
                production cycles, and infrastructure. Across West Africa — and Nigeria specifically — arable
                land with verified title and reliable water is structurally undersupplied relative to
                food, feed, and export demand. That supply constraint is the foundation of long-cycle
                returns.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">The three return components</h2>
              <ol className="mt-4 space-y-4">
                <li>
                  <span className="font-semibold text-ink">1. Land appreciation.</span> Verified-title
                  agricultural land tends to revalue as access, infrastructure, and surrounding development
                  improve. This is the slowest and most reliable component.
                </li>
                <li>
                  <span className="font-semibold text-ink">2. Biological growth.</span> Plantation systems
                  (tree crops, perennials) compound value as canopies mature — the asset itself is
                  growing on the balance sheet.
                </li>
                <li>
                  <span className="font-semibold text-ink">3. Operating cash flow.</span> Once mature,
                  managed agronomy produces recurring harvest cash flow with multi-year visibility.
                </li>
              </ol>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Cash-flow profile by stage</h2>
              <ul className="mt-4 space-y-3">
                <li>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Years 0–2 · Acquisition & development.</span>
                  <p className="mt-1">Capital deployed into land, clearing, planting, and infrastructure. No yield. Value accretion is in the asset itself.</p>
                </li>
                <li>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Years 2–5 · Establishment.</span>
                  <p className="mt-1">Early production for short-cycle crops; canopy and root development for tree crops. Cash flow begins to offset operating cost.</p>
                </li>
                <li>
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Years 5+ · Maturity.</span>
                  <p className="mt-1">Stabilised harvest cash flow with documented agronomy. The compounding component is most visible here.</p>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Comparing against traditional asset classes</h2>
              <p className="mt-4">
                Public equities offer liquidity and daily mark-to-market but correlate to global cycles.
                Investment-grade bonds offer income but no real-asset backing. Farmland sits between
                them: less liquid than either, but uncorrelated to public markets and backed by physical,
                inspectable land. For long-cycle capital, that trade-off is the point — not a flaw.
              </p>
            </div>

            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">How Farm 360 underwrites a project</h2>
              <p className="mt-4">
                Every project is treated as a discrete asset. We start with title verification and
                soil/water suitability, then overlay a documented production system, build the
                operational infrastructure, and report monthly from the field. The framework above is
                what we use to size each component of return for the asset before it is structured.
              </p>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto max-w-3xl px-6 py-16">
            <div className="border border-ink bg-ink p-8 text-bone">
              <p className="eyebrow !text-bone/50">Continue</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">Request the full valuation framework</h3>
              <p className="mt-3 text-sm text-bone/70">
                Qualified investors and partners can request the long-form document and arrange a site visit.
              </p>
              <Link to="/contact" className="mt-6 inline-flex h-11 items-center bg-bone px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">
                Contact our team →
              </Link>
            </div>
          </div>
        </section>
      </article>
    </SiteLayout>
  );
}
