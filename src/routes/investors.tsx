import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";

export const Route = createFileRoute("/investors")({
  head: () => ({
    meta: [
      { title: "Investor Relations — Farm 360 Ltd" },
      {
        name: "description",
        content:
          "Institutional investor relations for Farm 360 Ltd — structured African agricultural assets, quarterly reporting, and long-cycle capital partnerships from Lagos, Nigeria.",
      },
      { property: "og:title", content: "Investor Relations — Farm 360 Ltd" },
      {
        property: "og:description",
        content:
          "Structured farmland, plantation, and agri-infrastructure investments with institutional-grade reporting.",
      },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/investors" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/investors" }],
  }),
  component: Investors,
});

const TIERS = [
  {
    tag: "Tier I",
    name: "Anchor Capital",
    ticket: "$5M+",
    horizon: "10–15 yrs",
    perks: [
      "Board observer seat",
      "Co-investment rights on new asset acquisitions",
      "Bespoke quarterly attribution reporting",
      "On-site asset inspections annually",
    ],
  },
  {
    tag: "Tier II",
    name: "Institutional",
    ticket: "$1M – $5M",
    horizon: "7–10 yrs",
    perks: [
      "Quarterly portfolio reporting stream",
      "Sector research briefs & valuation frameworks",
      "Priority allocation on new vintages",
      "Half-yearly investor forum",
    ],
    featured: true,
  },
  {
    tag: "Tier III",
    name: "Qualified Partner",
    ticket: "$250K – $1M",
    horizon: "5–7 yrs",
    perks: [
      "Standard quarterly reporting",
      "Access to insights & research library",
      "Annual portfolio review",
    ],
  },
] as const;

const PILLARS = [
  { k: "Governance", v: "Audited annual financials, independent trustee, and formal investment committee." },
  { k: "Transparency", v: "Standardised quarterly asset reports, valuation methodology disclosed to LPs." },
  { k: "Alignment", v: "GP co-investment in every vintage; fees only on deployed capital." },
  { k: "Discipline", v: "Sector-focused mandate — no opportunistic drift outside structured agri assets." },
];

const FAQS = [
  {
    q: "How is capital deployed?",
    a: "Capital is called against project milestones — land acquisition, land preparation, planting, and infrastructure — never as a lump sum.",
  },
  {
    q: "What jurisdictions do you operate in?",
    a: "Farm 360 is headquartered in Lagos, Nigeria, with active project pipelines across West and East Africa. All holding vehicles are structured under recognised frameworks.",
  },
  {
    q: "How are returns generated?",
    a: "Blended returns from land appreciation, yield-cycle harvest revenue, and infrastructure lease income across the asset's productive life.",
  },
  {
    q: "Is there a secondary market?",
    a: "Interests can be transferred to qualified investors subject to fund documentation. Farm 360 facilitates matching but does not guarantee liquidity.",
  },
];

function Investors() {
  return (
    <SiteLayout>
      {/* HERO */}
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-24 text-white sm:px-14 sm:py-32">
          <div className="absolute -right-40 top-0 h-[32rem] w-[32rem] rounded-full bg-gold/10 blur-3xl" />
          <div className="absolute inset-0 grid-bg opacity-[0.08]" />
          <div className="relative max-w-3xl">
            <p className="eyebrow !text-gold">Investor Relations</p>
            <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">
              Structured African agricultural assets, built for long-cycle capital.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg">
              Farm 360 partners with institutional allocators, family offices, and
              development finance vehicles to develop farmland, plantations, and
              agri-infrastructure as a durable, reportable asset class.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex h-12 items-center rounded-full bg-gold px-6 text-[11px] font-bold uppercase tracking-[0.18em] text-forest-deep transition-transform hover:-translate-y-0.5"
              >
                Request Investor Deck →
              </Link>
              <Link
                to="/insights"
                className="inline-flex h-12 items-center rounded-full border border-white/20 px-6 text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-white/10"
              >
                View Research
              </Link>
            </div>
          </div>

          {/* KPI RAIL */}
          <div className="relative mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/5 sm:grid-cols-4">
            {[
              { k: "AUM Target", v: "$120M" },
              { k: "Vintages Open", v: "2" },
              { k: "Avg. Horizon", v: "8 yrs" },
              { k: "Reporting", v: "Quarterly" },
            ].map((s) => (
              <div key={s.k} className="bg-forest-deep px-6 py-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/80">{s.k}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-white">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
        <h2 className="eyebrow gold-rule">Investment Framework</h2>
        <p className="mt-4 max-w-3xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Four operating principles shape every allocation decision.
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <div
              key={p.k}
              className="group relative overflow-hidden rounded-2xl border border-rule bg-white p-8 transition-all hover:-translate-y-1 hover:border-forest/30 hover:shadow-[0_20px_60px_-20px_rgba(15,93,49,0.2)]"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
                0{i + 1}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">{p.k}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.v}</p>
              <span className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          ))}
        </div>
      </section>

      {/* TIERS */}
      <section className="px-4 pb-24 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-bone/60 p-8 sm:p-14">
          <div className="max-w-2xl">
            <h2 className="eyebrow gold-rule">Partnership Tiers</h2>
            <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Three access tiers, one governance standard.
            </p>
            <p className="mt-4 text-sm text-muted-foreground">
              Every partner receives the same audited reporting; tier defines allocation
              rights, ticket size, and board access.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {TIERS.map((t) => {
              const isFeat = "featured" in t && t.featured;
              return (
                <div
                  key={t.tag}
                  className={
                    isFeat
                      ? "relative overflow-hidden rounded-2xl bg-forest-deep p-8 text-white shadow-[0_30px_80px_-30px_rgba(15,93,49,0.5)]"
                      : "relative overflow-hidden rounded-2xl border border-rule bg-white p-8"
                  }
                >
                  {isFeat && (
                    <span className="absolute right-6 top-6 rounded-full bg-gold px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-forest-deep">
                      Most Common
                    </span>
                  )}
                  <p
                    className={
                      isFeat
                        ? "font-mono text-[11px] uppercase tracking-[0.2em] text-gold"
                        : "font-mono text-[11px] uppercase tracking-[0.2em] text-forest"
                    }
                  >
                    {t.tag}
                  </p>
                  <h3
                    className={
                      isFeat
                        ? "mt-3 font-display text-2xl font-semibold text-white"
                        : "mt-3 font-display text-2xl font-semibold text-ink"
                    }
                  >
                    {t.name}
                  </h3>
                  <div className="mt-6 flex items-baseline gap-3">
                    <span
                      className={
                        isFeat
                          ? "font-display text-4xl font-semibold text-white"
                          : "font-display text-4xl font-semibold text-ink"
                      }
                    >
                      {t.ticket}
                    </span>
                    <span
                      className={
                        isFeat
                          ? "font-mono text-[11px] uppercase tracking-[0.16em] text-white/60"
                          : "font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground"
                      }
                    >
                      / {t.horizon}
                    </span>
                  </div>
                  <ul className={isFeat ? "mt-8 space-y-3 text-sm text-white/80" : "mt-8 space-y-3 text-sm text-muted-foreground"}>
                    {t.perks.map((p) => (
                      <li key={p} className="flex gap-3">
                        <span className={isFeat ? "mt-2 h-1 w-3 shrink-0 bg-gold" : "mt-2 h-1 w-3 shrink-0 bg-forest"} />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        <h2 className="eyebrow gold-rule">Frequently Asked</h2>
        <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          For allocators evaluating our mandate.
        </p>
        <dl className="mt-10 divide-y divide-rule border-y border-rule">
          {FAQS.map((f) => (
            <div key={f.q} className="grid gap-4 py-6 md:grid-cols-3">
              <dt className="font-display text-base font-semibold text-ink md:col-span-1">{f.q}</dt>
              <dd className="text-sm leading-relaxed text-muted-foreground md:col-span-2">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink p-10 text-white sm:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="eyebrow !text-gold">Next Step</p>
              <h3 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                Request the current vintage memorandum.
              </h3>
              <p className="mt-4 text-sm text-white/70">
                We share the full IM, term sheet, and audited financial history after a
                brief qualification call.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center rounded-full bg-gold px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-forest-deep transition-transform hover:-translate-y-0.5"
            >
              Speak with IR →
            </Link>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
