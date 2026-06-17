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

function About() {
  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">About Farm 360</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-6xl">
            An agricultural asset development company building structured, reportable farmland and plantation assets.
          </h1>
        </div>
      </section>

      <section className="border-b border-rule bg-bone/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="eyebrow">Our Mandate</h2>
          </div>
          <div className="lg:col-span-8 space-y-6 text-base leading-relaxed text-foreground/90">
            <p>
              Farm 360 Ltd was founded to formalise agricultural development across Africa as an institutional-grade asset class. We acquire suitable agricultural land, structure long-cycle production systems on it, build the operational infrastructure required to manage it, and deliver transparent performance reporting to investors and partners.
            </p>
            <p>
              We treat each project as a discrete, reportable asset — not a farming activity. Land, trees, equipment, and operating systems are the asset; managed cycles are the cash flow.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <h2 className="eyebrow">Operating Principles</h2>
          <div className="mt-8 grid gap-px bg-rule md:grid-cols-3">
            {[
              ["Asset, not activity", "Every position is structured as a physical, recordable asset with a documented operating system."],
              ["Reporting first", "Monthly field reports and quarterly portfolio briefs are foundational — not an afterthought."],
              ["Physical verification", "Site visits, on-site project managers, and direct verification are core to the model."],
              ["Long-cycle discipline", "We underwrite cycles measured in years, not seasons."],
              ["Operational standardisation", "Standard agronomy, standard reporting, standard governance across every asset."],
              ["Capital alignment", "Investor structures reflect the cash-flow profile of the underlying asset."],
            ].map(([t, b]) => (
              <div key={t} className="bg-background p-6">
                <h3 className="font-display text-lg font-semibold text-ink">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex flex-col items-start justify-between gap-6 border border-ink bg-ink p-10 text-bone md:flex-row md:items-center">
            <div>
              <p className="eyebrow !text-bone/50">Partnerships</p>
              <h3 className="mt-3 font-display text-2xl font-semibold">Discuss a development, partnership, or land asset</h3>
            </div>
            <Link to="/contact" className="inline-flex h-11 items-center bg-bone px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink">
              Contact our team →
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
