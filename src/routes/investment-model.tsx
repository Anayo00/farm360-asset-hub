import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/investment-model")({
  head: () => ({
    meta: [
      { title: "Investment Model — Farm 360 Ltd" },
      { name: "description", content: "Farm 360's asset framework: how we structure land, production systems, and infrastructure into transparent, reportable agricultural assets." },
      { property: "og:title", content: "Investment Model — Farm 360 Ltd" },
      { property: "og:description", content: "Asset framework and project lifecycle for structured agricultural development across Africa." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/investment-model" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/investment-model" }],
  }),
  component: InvestmentModel,
});

function InvestmentModel() {
  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">Investment Model</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
            Structured agricultural development as a transparent asset framework.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Each Farm 360 asset is structured, instrumented, and reported as a discrete development unit — combining land, production systems, and infrastructure.
          </p>
        </div>
      </section>

      <section className="border-b border-rule bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <h2 className="eyebrow !text-bone/50">Asset Framework</h2>
          <div className="mt-8 grid gap-px bg-bone/15 md:grid-cols-3">
            {[
              ["Land", "Verified-title agricultural land secured as the foundational asset."],
              ["Production System", "Crop selection, agronomy plan, and cycle structure overlaid on the land."],
              ["Infrastructure", "Irrigation, storage, processing, and dispatch installed and operated."],
            ].map(([t, b]) => (
              <div key={t} className="bg-ink p-8">
                <p className="font-display text-xl font-semibold">{t}</p>
                <p className="mt-3 text-sm leading-relaxed text-bone/70">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="eyebrow">Lifecycle</h2>
          <ol className="mt-8 divide-y divide-rule border-y border-rule">
            {[
              ["Identification", "Site sourcing, due diligence, and structuring."],
              ["Acquisition", "Title verification and land transfer."],
              ["Development", "Clearing, soil work, planting, and infrastructure build."],
              ["Operation", "Managed agronomy with monthly field reporting."],
              ["Maturity", "Harvest cycle stabilisation and ongoing yield management."],
            ].map(([t, b], i) => (
              <li key={t} className="grid grid-cols-12 gap-6 py-7">
                <span className="col-span-2 font-mono text-[12px] text-muted-foreground">0{i + 1}</span>
                <div className="col-span-10">
                  <h3 className="font-display text-xl font-semibold text-ink">{t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-px bg-rule sm:grid-cols-2">
            <Link to="/projects" className="group flex items-center justify-between bg-background px-8 py-12 hover:bg-bone/60">
              <span className="font-display text-xl font-semibold text-ink">See active assets</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link to="/contact" className="group flex items-center justify-between bg-ink px-8 py-12 text-bone hover:bg-ink/90">
              <span className="font-display text-xl font-semibold">Request the model document</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/70 group-hover:translate-x-1 transition-transform">→</span>
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
