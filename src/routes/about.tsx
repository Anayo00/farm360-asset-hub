import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Farm 360 — Agricultural Asset Developer" },
      { name: "description", content: "Farm 360 Ltd structures agricultural development across Africa as a formal asset class, operated from Lagos, Nigeria with transparent field reporting." },
      { property: "og:title", content: "About Farm 360 — Agricultural Asset Developer" },
      { property: "og:description", content: "Our mandate and operating principles for structured agricultural asset development across Africa." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/about" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/about" }],
  }),
  component: About,
});

const principles: Array<[string, string]> = [
  ["Asset, not activity", "Every position is structured as a physical, recordable asset with a documented operating system."],
  ["Reporting first", "Monthly field reports and quarterly portfolio briefs are foundational — not an afterthought."],
  ["Physical verification", "Site visits, on-site project managers, and direct verification are core to the model."],
  ["Long-cycle discipline", "We underwrite cycles measured in years, not seasons."],
  ["Operational standardisation", "Standard agronomy, standard reporting, standard governance across every asset."],
  ["Capital alignment", "Investor structures reflect the cash-flow profile of the underlying asset."],
];

function About() {
  return (
    <SiteLayout>
      {/* Hero */}
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-forest-deep via-forest to-forest-deep px-8 py-20 text-white sm:px-14 sm:py-28">
          <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-sage/25 blur-3xl" />
          <div className="relative grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="eyebrow !text-gold">About Farm 360</p>
              <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Building structured, reportable farmland and plantation assets across Africa.
              </h1>
              <p className="mt-8 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
                Farm 360 Ltd is an agricultural asset development company operated from Lagos, Nigeria. We formalise African agriculture into an institutional-grade asset class.
              </p>
            </div>
            <div className="lg:col-span-4 lg:pt-12">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur">
                <p className="eyebrow !text-gold">Head Office</p>
                <p className="mt-4 font-display text-lg font-semibold">Lagos, Nigeria</p>
                <p className="mt-2 text-sm text-white/70">info@farm360.com</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mandate */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="eyebrow gold-rule">Our Mandate</h2>
            <p className="mt-6 font-display text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl">
              Agriculture, formalised as an asset class.
            </p>
          </div>
          <div className="space-y-6 text-base leading-relaxed text-foreground/90 lg:col-span-8">
            <p>
              Farm 360 Ltd was founded to formalise agricultural development across Africa as an institutional-grade asset class. We acquire suitable agricultural land, structure long-cycle production systems on it, build the operational infrastructure required to manage it, and deliver transparent performance reporting to investors and partners.
            </p>
            <p>
              We treat each project as a discrete, reportable asset — not a farming activity. Land, trees, equipment, and operating systems are the asset; managed cycles are the cash flow. That framing dictates how we underwrite, build, staff, and report on every site under management.
            </p>
          </div>
        </div>
      </section>

      {/* By the numbers band */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden rounded-3xl bg-rule sm:grid-cols-4">
          {[
            ["Founded", "Lagos, NG"],
            ["Focus", "West Africa"],
            ["Cycle", "5–15 yrs"],
            ["Reporting", "Monthly"],
          ].map(([k, v]) => (
            <div key={k} className="bg-white p-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{k}</p>
              <p className="mt-3 font-display text-2xl font-semibold text-forest">{v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Operating principles */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="eyebrow gold-rule">Operating Principles</h2>
            <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">The rules we build every asset against.</p>
          </div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {principles.map(([t, b], i) => (
            <article
              key={t}
              className="group relative overflow-hidden rounded-2xl border border-rule bg-white p-8 transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.2)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted-foreground">0{i + 1}</span>
                <span className="h-1.5 w-6 rounded-full bg-gold transition-all group-hover:w-10" />
              </div>
              <h3 className="mt-6 font-display text-lg font-semibold text-ink">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-10 text-white sm:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="eyebrow !text-gold">Partnerships</p>
              <h3 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Discuss a development, partnership, or land asset.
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
