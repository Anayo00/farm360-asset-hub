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

const framework: Array<[string, string, string]> = [
  ["01", "Land", "Verified-title agricultural land secured as the foundational asset — soil, water, and access diligenced before capital is committed."],
  ["02", "Production System", "Crop selection, agronomy plan, and cycle structure overlaid on the land, matched to the site's biophysical profile."],
  ["03", "Infrastructure", "Irrigation, storage, processing, and dispatch installed and operated to a standardised specification."],
];

const lifecycle: Array<[string, string]> = [
  ["Identification", "Site sourcing, due diligence, and asset structuring against the framework."],
  ["Acquisition", "Title verification, land transfer, and formal registration of the asset."],
  ["Development", "Clearing, soil work, planting, and infrastructure build to spec."],
  ["Operation", "Managed agronomy with monthly field reporting and quarterly briefs."],
  ["Maturity", "Harvest cycle stabilisation and ongoing yield and cash-flow management."],
];

function InvestmentModel() {
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-20 text-white sm:px-14 sm:py-28">
          <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-sage/25 blur-3xl" />
          <div className="relative max-w-4xl">
            <p className="eyebrow !text-gold">Investment Model</p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
              A transparent framework for agricultural development as an asset.
            </h1>
            <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              Each Farm 360 asset is structured, instrumented, and reported as a discrete development unit — combining verified land, a documented production system, and installed operational infrastructure.
            </p>
          </div>
        </div>
      </section>

      {/* Asset framework */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="eyebrow gold-rule">Asset Framework</h2>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground sm:inline">Three layers · one asset</span>
        </div>
        <p className="mt-4 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Land, production system, infrastructure — one instrumented asset.
        </p>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {framework.map(([n, t, b]) => (
            <div
              key={t}
              className="group relative overflow-hidden rounded-3xl border border-rule bg-white p-8 transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.25)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted-foreground">{n}</span>
                <span className="h-1.5 w-6 rounded-full bg-gold transition-all group-hover:w-12" />
              </div>
              <h3 className="mt-8 font-display text-2xl font-semibold text-forest">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Lifecycle */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-bone/60 p-8 sm:p-14">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="eyebrow gold-rule">Project Lifecycle</h2>
              <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                From site sourced to yield stabilised.
              </p>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                Every asset moves through the same five documented phases, with defined outputs and reporting cadence at each stage.
              </p>
            </div>
            <ol className="space-y-3 lg:col-span-8">
              {lifecycle.map(([t, b], i) => (
                <li
                  key={t}
                  className="group grid grid-cols-12 items-start gap-4 rounded-2xl border border-transparent bg-white p-6 transition-colors hover:border-forest/30"
                >
                  <div className="col-span-2 md:col-span-1">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-forest text-white font-mono text-[11px]">
                      0{i + 1}
                    </span>
                  </div>
                  <div className="col-span-10 md:col-span-11">
                    <h3 className="font-display text-xl font-semibold text-ink">{t}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Return components */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            ["Land Appreciation", "Verified-title farmland revalues as surrounding access, infrastructure, and development improve."],
            ["Biological Growth", "Plantation systems compound value on the balance sheet as canopies and root systems mature."],
            ["Operating Cash Flow", "Recurring harvest cash flow with multi-year visibility once the asset reaches maturity."],
          ].map(([t, b], i) => (
            <div key={t} className="relative overflow-hidden rounded-3xl border border-rule bg-white p-8">
              <span className="font-mono text-[11px] text-muted-foreground">Return · 0{i + 1}</span>
              <h3 className="mt-6 font-display text-xl font-semibold text-ink">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b}</p>
              <div className="mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-forest to-gold" />
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            to="/projects"
            className="group relative overflow-hidden rounded-3xl border border-rule bg-white p-10 transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.25)]"
          >
            <p className="eyebrow">Portfolio</p>
            <h3 className="mt-6 font-display text-2xl font-semibold text-ink">See active assets</h3>
            <p className="mt-3 text-sm text-muted-foreground">Browse live projects with progress, updates, and reporting.</p>
            <span className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-forest">
              View portfolio <span className="transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
          <Link
            to="/contact"
            className="group relative overflow-hidden rounded-3xl bg-forest-deep p-10 text-white transition-all hover:-translate-y-1"
          >
            <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative">
              <p className="eyebrow !text-gold">Documentation</p>
              <h3 className="mt-6 font-display text-2xl font-semibold">Request the model document</h3>
              <p className="mt-3 text-sm text-white/70">Full asset framework, underwriting notes, and reporting standards.</p>
              <span className="mt-8 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-gold">
                Contact team <span className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
