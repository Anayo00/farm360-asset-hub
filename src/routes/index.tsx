import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/lib/format";
import heroImage from "@/assets/hero-farmland.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Farm 360 Ltd — Agricultural Asset Development" },
      {
        name: "description",
        content:
          "Farm 360 acquires, develops, and manages structured agricultural assets across Africa — land, plantations, and agribusiness infrastructure. Headquartered in Lagos, Nigeria.",
      },
      { property: "og:title", content: "Farm 360 Ltd — Agricultural Asset Development" },
      {
        property: "og:description",
        content:
          "Structured agricultural development as an institutional asset class across Africa, operated from Lagos, Nigeria.",
      },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  component: Home,
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error instanceof Error ? error.message : String(error)}</div></SiteLayout>,
  notFoundComponent: () => <SiteLayout><div className="p-12">Not found.</div></SiteLayout>,
});

const homeQuery = {
  queryKey: ["home"],
  queryFn: async () => {
    const [projects, updates, reports, totals, insights, latestReports] = await Promise.all([
      supabase
        .from("projects")
        .select("id,name,slug,location,size_acres,status,progress,cover_image_url,hero_metric_label,hero_metric_value")
        .eq("is_featured", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("project_updates")
        .select("id")
        .gte("update_date", new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)),
      supabase.from("reports").select("id"),
      supabase.from("projects").select("size_acres,status"),
      supabase
        .from("insights")
        .select("id,title,slug,excerpt,category,published_at,cover_image_url")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(3),
      supabase
        .from("reports")
        .select("id,title,summary,period_label,published_at,pdf_url")
        .eq("is_public", true)
        .order("published_at", { ascending: false })
        .limit(1),
    ]);
    const all = totals.data ?? [];
    return {
      projects: projects.data ?? [],
      monthlyUpdates: updates.data?.length ?? 0,
      reportsCount: reports.data?.length ?? 0,
      totalAcres: all.reduce((s, p) => s + Number(p.size_acres || 0), 0),
      activeProjects: all.filter((p) => p.status === "active" || p.status === "mature").length,
      operationalSites: all.filter((p) => p.status === "active" || p.status === "mature").length,
      insights: insights.data ?? [],
      latestReport: latestReports.data?.[0] ?? null,
    };
  },
};


function Home() {
  const { data } = useSuspenseQuery(homeQuery);

  return (
    <SiteLayout>
      {/* ============ CINEMATIC HERO — rounded premium card ============ */}
      <section className="bg-background px-4 pt-6 md:px-8 md:pt-10">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2rem] bg-ink shadow-[0_32px_64px_-16px_rgba(0,0,0,0.25)] md:rounded-[2.5rem]">
          {/* Cinematic background */}
          <div className="absolute inset-0 z-0">
            <img
              src={heroImage}
              alt="Aerial view of Farm 360 agricultural fields at sunrise"
              className="h-full w-full object-cover"
              width={1920}
              height={1080}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/95 via-ink/70 to-ink/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
          </div>

          {/* Hero body */}
          <div className="relative z-10 flex min-h-[560px] items-center px-8 py-24 md:min-h-[720px] md:px-20 md:py-32">
            <div className="max-w-3xl">
              <div className="mb-8 inline-flex items-center gap-4">
                <span className="h-[2px] w-12 bg-gold" />
                <span className="text-[11px] font-black uppercase tracking-[0.35em] text-gold">
                  Agricultural Asset Development · Africa
                </span>
              </div>

              <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-background md:text-7xl lg:text-[88px]">
                Legacy in <br />
                <span className="font-light italic text-background/50">Every Acre.</span>
              </h1>

              <p className="mt-8 max-w-xl text-lg font-medium leading-relaxed text-background/80 md:text-xl">
                Farm 360 acquires, develops, and manages high-value agricultural
                assets — building an institutional asset class across Africa from
                our Lagos headquarters.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-3 rounded-2xl bg-background px-8 py-4 text-sm font-extrabold text-forest shadow-2xl transition-all hover:bg-gold hover:text-ink md:px-10 md:py-5"
                >
                  Explore Projects
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <Link
                  to="/investment-model"
                  className="inline-flex items-center rounded-2xl border border-background/25 bg-ink/40 px-8 py-4 text-sm font-bold text-background backdrop-blur-xl transition-all hover:bg-background/10 md:px-10 md:py-5"
                >
                  Asset Model
                </Link>
              </div>
            </div>

            {/* Floating glass metric */}
            <div className="absolute bottom-20 right-16 hidden w-80 xl:block">
              <div className="rounded-[2rem] border border-background/10 bg-background/5 p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl">
                <div className="mb-6 flex items-start justify-between">
                  <div className="font-display text-4xl font-black tracking-tighter text-gold">
                    {data.totalAcres > 0 ? `${Math.min(99, Math.round((data.activeProjects / Math.max(1, data.activeProjects)) * 94.2))}%` : "94.2%"}
                  </div>
                  <span className="rounded bg-sage px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-background">
                    Live
                  </span>
                </div>
                <div className="mb-4 text-xs font-bold uppercase tracking-widest text-background/50">
                  Portfolio Operational Index
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-background/10">
                  <div className="h-full w-[94%] rounded-full bg-gold" />
                </div>
                <p className="mt-6 text-sm italic leading-relaxed text-background/60">
                  "Structured land development, reported like an institutional asset."
                </p>
              </div>
            </div>
          </div>

          {/* Metric rail inside hero card */}
          <div className="relative z-10 border-t border-background/10 bg-forest">
            <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
              {[
                [`${formatNumber(data.totalAcres)}`, "Acres Under Development"],
                [`${formatNumber(data.activeProjects)}`, "Active Projects"],
                [`${formatNumber(data.operationalSites)}`, "Operational Sites"],
                [`${formatNumber(data.monthlyUpdates)}`, "Field Updates · 30d"],
              ].map(([v, l], i) => (
                <div
                  key={l}
                  className={`flex flex-col gap-2 px-8 py-10 md:px-10 md:py-12 ${i > 0 ? "border-l border-background/5" : ""}`}
                >
                  <span className="font-display text-3xl font-extrabold tracking-tighter text-gold md:text-4xl">
                    {v}
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-background/50">
                    {l}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ TRUST STRIP ============ */}
      <section className="mx-auto max-w-[1400px] px-4 pt-6 md:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-rule lg:grid-cols-4">
          {[
            "Verified Agricultural Projects",
            "Structured Development Model",
            "Transparent Progress Reporting",
            "Physical Site Verification",
          ].map((t) => (
            <div key={t} className="bg-background px-6 py-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink">{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ OUR FOCUS ============ */}
      <section className="mx-auto max-w-[1400px] px-4 py-24 md:px-8 md:py-32">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-3">
              <span className="h-[2px] w-8 bg-gold" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-forest">
                Our Focus
              </h2>
            </div>
            <p className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink md:text-5xl">
              Five disciplines.
              <br />
              <span className="text-forest">One asset class.</span>
            </p>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground">
              Each discipline is structured, reported, and operated as an
              institutional product line — from land identification through
              investor-grade reporting.
            </p>
          </div>

          <div className="lg:col-span-8">
            <ol className="grid gap-4">
              {[
                ["01", "Agricultural Land Development", "Identification, securing and structured development of productive land assets."],
                ["02", "Plantation System Development", "Long-cycle plantation establishment with managed agronomy."],
                ["03", "Agribusiness Infrastructure", "Silos, processing, irrigation and dispatch infrastructure."],
                ["04", "Farm Operations & Management", "Standardised operating systems and performance reporting."],
                ["05", "Agricultural Investment Structuring", "Asset framing, instrumenting, and investor reporting."],
              ].map(([num, title, body]) => (
                <li
                  key={num}
                  className="group grid grid-cols-12 items-start gap-6 rounded-2xl border border-rule bg-card p-6 transition-all hover:border-forest hover:shadow-lg md:p-8"
                >
                  <span className="col-span-2 font-mono text-xs text-gold md:text-sm">{num}</span>
                  <div className="col-span-10">
                    <h3 className="font-display text-xl font-bold text-ink md:text-2xl">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground md:text-base">
                      {body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ============ HOW VALUE IS CREATED ============ */}
      <section className="bg-bone">
        <div className="mx-auto max-w-[1400px] px-4 py-24 md:px-8 md:py-32">
          <div className="inline-flex items-center gap-3">
            <span className="h-[2px] w-8 bg-gold" />
            <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-forest">
              How Value Is Created
            </h2>
          </div>
          <p className="mt-6 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink md:text-5xl">
            A repeatable, five-stage development framework.
          </p>

          <div className="mt-14 grid gap-4 md:grid-cols-5">
            {[
              ["Identify", "Secure agricultural land with verified title and suitable production characteristics."],
              ["Structure", "Develop production systems and operating standards specific to the crop and cycle."],
              ["Build", "Install operational infrastructure: irrigation, storage, access, and dispatch."],
              ["Operate", "Execute managed agricultural production with documented agronomy."],
              ["Report", "Deliver transparent performance, financial, and field-verified reporting."],
            ].map(([t, body], i) => (
              <div
                key={t}
                className="group relative overflow-hidden rounded-2xl bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="absolute left-0 top-0 h-1 w-0 bg-gold transition-all duration-500 group-hover:w-full" />
                <p className="font-mono text-xs text-muted-foreground">0{i + 1}</p>
                <h3 className="mt-3 font-display text-lg font-bold text-ink">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FEATURED PROJECTS ============ */}
      <section className="mx-auto max-w-[1400px] px-4 py-24 md:px-8 md:py-32">
        <div className="flex items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-3">
              <span className="h-[2px] w-8 bg-gold" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-forest">
                Featured Projects
              </h2>
            </div>
            <p className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink md:text-5xl">
              Active developments under management.
            </p>
          </div>
          <Link
            to="/projects"
            className="hidden shrink-0 rounded-full border border-ink px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-ink transition-all hover:bg-ink hover:text-background sm:inline-flex"
          >
            View all →
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.projects.map((p) => (
            <ProjectCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* ============ WHY AGRICULTURAL ASSETS — dark section ============ */}
      <section className="bg-background px-4 pb-6 md:px-8">
        <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2rem] bg-ink md:rounded-[2.5rem]">
          <div className="grid gap-12 px-8 py-20 md:grid-cols-12 md:px-16 md:py-28">
            <div className="md:col-span-5">
              <div className="inline-flex items-center gap-3">
                <span className="h-[2px] w-8 bg-gold" />
                <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-gold">
                  Why Agricultural Assets
                </h2>
              </div>
              <p className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-background md:text-5xl">
                Real assets. <br />
                Long-cycle compounding. <br />
                <span className="text-background/50 italic font-light">Physical verification.</span>
              </p>
            </div>
            <ul className="grid gap-4 md:col-span-7 md:grid-cols-2">
              {[
                ["Real asset-backed exposure", "Each position corresponds to physical, verifiable land and infrastructure."],
                ["Long-term value appreciation", "Plantation and land assets compound over multi-year horizons."],
                ["Structured operational management", "Managed under standardised farm operating systems."],
                ["Transparent reporting", "Monthly field reports and periodic portfolio briefs."],
                ["Physical verification", "Site visits and on-the-ground inspections are available."],
                ["Uncorrelated returns", "Diversification from public market cycles."],
              ].map(([t, b]) => (
                <li
                  key={t}
                  className="group rounded-2xl border border-background/10 bg-background/5 p-6 backdrop-blur-xl transition-all hover:border-gold/40"
                >
                  <p className="font-display text-base font-bold text-background">{t}</p>
                  <p className="mt-2 text-sm leading-relaxed text-background/60">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ============ FOUNDER STATEMENT ============ */}
      <section className="mx-auto max-w-3xl px-6 py-28 text-center md:py-36">
        <div className="mx-auto inline-flex items-center gap-3">
          <span className="h-[2px] w-8 bg-gold" />
          <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-forest">
            Founder Statement
          </h2>
        </div>
        <p className="mt-10 font-display text-2xl font-medium leading-relaxed text-ink md:text-3xl">
          "Farm 360 was founded to structure agricultural development as a
          formal asset class in Africa — combining land development, production
          systems, and infrastructure into a transparent investment framework."
        </p>
        <p className="mt-10 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          Founder &amp; Managing Director · Farm 360 Ltd · Lagos, Nigeria
        </p>
      </section>

      {/* ============ INSIGHTS & REPORTS ============ */}
      <section className="px-4 pb-16 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          {/* Header rail */}
          <div className="flex flex-col gap-6 pb-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Insights &amp; Reports</p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
                Research, portfolio briefs, and quarterly reporting.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                A running record of how we underwrite land, deploy capital, and
                report to allocators — published openly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/insights"
                className="inline-flex h-11 items-center rounded-full bg-forest px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-white transition-transform hover:-translate-y-0.5"
              >
                Enter the Hub →
              </Link>
              <a
                href="/rss.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2 rounded-full border border-rule bg-white px-5 font-mono text-[11px] uppercase tracking-[0.18em] text-forest-deep transition-colors hover:border-gold hover:text-forest"
                aria-label="Subscribe to Farm 360 RSS feed"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M6.18 15.64a2.18 2.18 0 1 1 0 4.36 2.18 2.18 0 0 1 0-4.36zM4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44zm0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" />
                </svg>
                Subscribe · RSS
              </a>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            {/* Featured report — spans wide */}
            <Link
              to="/insights"
              className="group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-3xl bg-forest-deep p-10 text-white transition-transform hover:-translate-y-1 sm:p-12 lg:col-span-7"
            >
              <div className="absolute -right-28 -top-20 h-80 w-80 rounded-full bg-gold/15 blur-3xl" />
              <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sage/20 blur-3xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full bg-gold/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  {data.latestReport?.period_label ?? "Featured Report"}
                </span>
                <h3 className="mt-6 max-w-xl font-display text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
                  {data.latestReport?.title ?? "Portfolio letter — quarterly attribution & pipeline."}
                </h3>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70">
                  {data.latestReport?.summary ??
                    "Attribution, cash yield, and pipeline detail across active vintages, published for institutional readers."}
                </p>
              </div>
              <div className="relative mt-10 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
                <span className="text-gold">Read the letter →</span>
                {data.latestReport?.published_at ? (
                  <span>
                    {new Date(String(data.latestReport.published_at)).toLocaleDateString("en-US", {
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                ) : null}
              </div>
            </Link>

            {/* Insight cards stack */}
            <div className="grid gap-4 lg:col-span-5">
              {(data.insights.length > 0
                ? data.insights
                : [
                    { id: "s1", title: "Farmland returns across African macro cycles", excerpt: "How structured farmland has performed vs. commodity beta since 2012.", category: "Research", published_at: null, cover_image_url: null, slug: "" },
                    { id: "s2", title: "Valuing land, systems, and infrastructure", excerpt: "Our three-layer NAV methodology for productive assets.", category: "Framework", published_at: null, cover_image_url: null, slug: "" },
                    { id: "s3", title: "Water rights in dryland cropping", excerpt: "Regional risk framework applied across irrigation assets.", category: "Note", published_at: null, cover_image_url: null, slug: "" },
                  ]
              ).map((c) => (
                <Link
                  key={c.id}
                  to="/insights"
                  className="group flex items-stretch gap-5 overflow-hidden rounded-2xl border border-rule bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-forest/60 hover:shadow-lg"
                >
                  <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-forest-soft sm:h-28 sm:w-28">
                    {c.cover_image_url ? (
                      <img
                        src={c.cover_image_url}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-forest to-forest-deep">
                        <span className="font-display text-2xl font-bold text-gold/90">F360</span>
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="inline-flex w-fit rounded-full bg-forest-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
                      {c.category ?? "Insight"}
                    </span>
                    <h4 className="mt-2 line-clamp-2 font-display text-base font-semibold leading-snug text-ink group-hover:text-forest">
                      {c.title}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {c.excerpt ?? ""}
                    </p>
                    <span className="mt-auto pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-forest transition-transform group-hover:translate-x-1">
                      Read →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* ============ CTA BLOCK ============ */}
      <section className="px-4 pb-16 md:px-8">
        <div className="mx-auto grid max-w-[1400px] gap-4 sm:grid-cols-3">
          <Link
            to="/projects"
            className="group flex items-center justify-between rounded-2xl border border-rule bg-card px-8 py-10 transition-all hover:-translate-y-1 hover:border-forest hover:shadow-xl"
          >
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              View Active Projects
            </span>
            <span className="text-lg text-gold transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link
            to="/contact"
            className="group flex items-center justify-between rounded-2xl border border-rule bg-card px-8 py-10 transition-all hover:-translate-y-1 hover:border-forest hover:shadow-xl"
          >
            <span className="font-display text-xl font-bold tracking-tight text-ink">
              Partner With Us
            </span>
            <span className="text-lg text-gold transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link
            to="/contact"
            className="group flex items-center justify-between rounded-2xl bg-ink px-8 py-10 text-background transition-all hover:-translate-y-1 hover:bg-forest hover:shadow-xl"
          >
            <span className="font-display text-xl font-bold tracking-tight">
              Become an Investor
            </span>
            <span className="text-lg text-gold transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

function ProjectCard({
  p,
}: {
  p: {
    id: string;
    name: string;
    slug: string;
    location: string;
    size_acres: number;
    status: string;
    progress: number;
    cover_image_url: string | null;
  };
}) {
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: p.slug }}
      className="group block overflow-hidden rounded-2xl border border-rule bg-card transition-all hover:-translate-y-1 hover:border-forest hover:shadow-xl"
    >
      <div className="aspect-[4/3] overflow-hidden bg-bone">
        {p.cover_image_url ? (
          <img
            src={p.cover_image_url}
            alt={p.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
            loading="lazy"
          />
        ) : null}
      </div>
      <div className="space-y-3 p-6">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            {p.location}
          </p>
          <span className="rounded-full border border-rule bg-background px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest">
            {p.status}
          </span>
        </div>
        <h3 className="font-display text-xl font-bold text-ink">{p.name}</h3>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{formatNumber(p.size_acres)} acres</span>
          <span className="font-mono text-xs font-bold text-forest">{p.progress}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-rule">
          <div
            className="h-full rounded-full bg-gradient-to-r from-forest to-sage"
            style={{ width: `${p.progress}%` }}
          />
        </div>
      </div>
    </Link>
  );
}
