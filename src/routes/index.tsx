import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatNumber } from "@/lib/format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Farm 360 Ltd — Agricultural Asset Development" },
      {
        name: "description",
        content:
          "Farm 360 acquires, develops, and manages structured agricultural assets across Africa — land, plantations, and agribusiness infrastructure.",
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
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed to load: {error.message}</div></SiteLayout>,
  notFoundComponent: () => <SiteLayout><div className="p-12">Not found.</div></SiteLayout>,
});

const homeQuery = {
  queryKey: ["home"],
  queryFn: async () => {
    const [projects, updates, reports, totals] = await Promise.all([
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
    ]);
    const all = totals.data ?? [];
    return {
      projects: projects.data ?? [],
      monthlyUpdates: updates.data?.length ?? 0,
      reportsCount: reports.data?.length ?? 0,
      totalAcres: all.reduce((s, p) => s + Number(p.size_acres || 0), 0),
      activeProjects: all.filter((p) => p.status === "active" || p.status === "mature").length,
      operationalSites: all.filter((p) => p.status === "active" || p.status === "mature").length,
    };
  },
};

function Home() {
  const { data } = useSuspenseQuery(homeQuery);

  return (
    <SiteLayout>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-rule bg-background">
        <div className="absolute inset-0 grid-bg opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-6 pt-20 pb-24 lg:pt-28 lg:pb-32">
          <p className="eyebrow">Farm 360 Ltd · Agricultural Asset Development</p>
          <h1 className="mt-6 max-w-4xl font-display text-[40px] font-semibold leading-[1.05] tracking-tight text-ink sm:text-[56px] lg:text-[72px]">
            Building Africa's Next Generation of Agricultural Assets.
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            We acquire, develop, and manage high-value agricultural assets that generate long-term wealth through land development, plantation systems, and agribusiness infrastructure across Africa.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground/80">
            A structured approach to transforming raw land into productive, income-generating agricultural investments.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/projects" className="inline-flex h-11 items-center bg-ink px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-bone hover:opacity-90">
              Explore Projects →
            </Link>
            <Link to="/investment-model" className="inline-flex h-11 items-center border border-ink/80 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink hover:bg-ink hover:text-bone">
              View Asset Model
            </Link>
            <Link to="/contact" className="inline-flex h-11 items-center px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-ink">
              Request Partnership
            </Link>
          </div>
        </div>

        {/* Trust strip */}
        <div className="relative border-t border-rule bg-bone/40">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-rule lg:grid-cols-4">
            {[
              "Verified Agricultural Projects",
              "Structured Asset Development Model",
              "Transparent Progress Reporting",
              "Physical Site Access Available",
            ].map((t) => (
              <div key={t} className="px-6 py-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE DASHBOARD */}
      <section className="border-b border-rule bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow !text-bone/50">Live Portfolio Snapshot</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Real assets. Real data. Updated continuously.
              </h2>
            </div>
            <Link to="/projects" className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-bone/70 hover:text-bone sm:inline">
              All projects →
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-px bg-bone/15 lg:grid-cols-4">
            <Stat label="Land Under Development" value={`${formatNumber(data.totalAcres)} ac`} />
            <Stat label="Active Agricultural Projects" value={formatNumber(data.activeProjects)} />
            <Stat label="Operational Sites" value={formatNumber(data.operationalSites)} />
            <Stat label="Field Updates · Last 30 Days" value={formatNumber(data.monthlyUpdates)} />
          </div>
        </div>
      </section>

      {/* OUR FOCUS */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow">Our Focus</p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Five disciplines.<br />One asset class.
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-muted-foreground">
                Each discipline is structured, reported, and operated as an institutional product line.
              </p>
            </div>
            <div className="lg:col-span-8">
              <ol className="divide-y divide-rule border-y border-rule">
                {[
                  ["01", "Agricultural Land Development", "Identification, securing and structured development of productive land assets."],
                  ["02", "Plantation System Development", "Long-cycle plantation establishment with managed agronomy."],
                  ["03", "Agribusiness Infrastructure", "Silos, processing, irrigation and dispatch infrastructure."],
                  ["04", "Farm Operations & Management Systems", "Standardised operating systems and performance reporting."],
                  ["05", "Agricultural Investment Structuring", "Asset framing, instrumenting, and investor reporting."],
                ].map(([num, title, body]) => (
                  <li key={num} className="grid grid-cols-12 gap-6 py-7">
                    <span className="col-span-2 font-mono text-[12px] text-muted-foreground">{num}</span>
                    <div className="col-span-10">
                      <h3 className="font-display text-xl font-semibold text-ink">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* HOW VALUE IS CREATED */}
      <section className="border-b border-rule bg-bone/40">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">How Value Is Created</p>
          <h2 className="mt-4 max-w-2xl font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            A repeatable, five-stage development framework.
          </h2>

          <div className="mt-12 grid gap-px bg-rule md:grid-cols-5">
            {[
              ["Identify", "Secure agricultural land with verified title and suitable production characteristics."],
              ["Structure", "Develop production systems and operating standards specific to the crop and cycle."],
              ["Build", "Install operational infrastructure: irrigation, storage, access, and dispatch."],
              ["Operate", "Execute managed agricultural production with documented agronomy."],
              ["Report", "Deliver transparent performance, financial, and field-verified reporting."],
            ].map(([t, body], i) => (
              <div key={t} className="bg-background p-6">
                <p className="font-mono text-[11px] text-muted-foreground">0{i + 1}</p>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Featured Projects</p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Active developments under management.
              </h2>
            </div>
            <Link to="/projects" className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground hover:text-ink sm:inline">
              View all →
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {data.projects.map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY AGRICULTURAL ASSETS */}
      <section className="border-b border-rule bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="eyebrow !text-bone/50">Why Agricultural Assets</p>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Real assets. Long-cycle compounding. Physical verification.
              </h2>
            </div>
            <ul className="grid gap-px bg-bone/15 lg:col-span-7 lg:grid-cols-2">
              {[
                ["Real asset-backed exposure", "Each position corresponds to physical, verifiable land and infrastructure."],
                ["Long-term value appreciation", "Plantation and land assets compound over multi-year horizons."],
                ["Structured operational management", "Managed under standardised farm operating systems."],
                ["Transparent reporting", "Monthly field reports and periodic portfolio briefs."],
                ["Physical verification", "Site visits and on-the-ground inspections are available."],
                ["Diversification", "Uncorrelated to public market cycles."],
              ].map(([t, b]) => (
                <li key={t} className="bg-ink p-6">
                  <p className="font-display text-base font-semibold text-bone">{t}</p>
                  <p className="mt-2 text-sm leading-relaxed text-bone/70">{b}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FOUNDER STATEMENT */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <p className="eyebrow">Founder Statement</p>
          <p className="mt-8 font-display text-2xl leading-relaxed text-ink sm:text-3xl">
            "Farm 360 was founded to structure agricultural development as a formal asset class in Africa — combining land development, production systems, and infrastructure into a transparent investment framework."
          </p>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            Founder & Managing Director · Farm 360 Ltd
          </p>
        </div>
      </section>

      {/* CTA BLOCK */}
      <section>
        <div className="mx-auto grid max-w-7xl gap-px bg-rule px-0 sm:grid-cols-3">
          <Link to="/projects" className="group flex items-center justify-between bg-background px-8 py-12 transition-colors hover:bg-bone/60">
            <span className="font-display text-xl font-semibold tracking-tight text-ink">View Active Projects</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link to="/contact" className="group flex items-center justify-between bg-background px-8 py-12 transition-colors hover:bg-bone/60">
            <span className="font-display text-xl font-semibold tracking-tight text-ink">Partner With Us</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-transform group-hover:translate-x-1">→</span>
          </Link>
          <Link to="/contact" className="group flex items-center justify-between bg-ink px-8 py-12 text-bone transition-colors hover:bg-ink/90">
            <span className="font-display text-xl font-semibold tracking-tight">Become an Investor</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/70 transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-ink p-6 sm:p-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/50">{label}</p>
      <p className="mt-4 font-display text-3xl font-semibold tracking-tight text-bone sm:text-5xl">{value}</p>
    </div>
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
      className="group block border border-rule bg-background transition-colors hover:border-ink"
    >
      <div className="aspect-[4/3] overflow-hidden bg-bone">
        {p.cover_image_url ? (
          <img src={p.cover_image_url} alt={p.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" loading="lazy" />
        ) : null}
      </div>
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{p.location}</p>
          <span className="border border-rule px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink">{p.status}</span>
        </div>
        <h3 className="font-display text-lg font-semibold text-ink">{p.name}</h3>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{formatNumber(p.size_acres)} acres</span>
          <span className="font-mono text-[11px] text-ink">{p.progress}%</span>
        </div>
        <div className="h-1 w-full bg-rule">
          <div className="h-full bg-ink" style={{ width: `${p.progress}%` }} />
        </div>
      </div>
    </Link>
  );
}

