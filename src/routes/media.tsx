import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/media")({
  head: () => ({
    meta: [
      { title: "Media Center — Farm 360 Ltd" },
      { name: "description", content: "Drone footage, on-site photography, and verified project visuals from Farm 360 agricultural development sites across Africa." },
      { property: "og:title", content: "Media Center — Farm 360 Ltd" },
      { property: "og:description", content: "Drone, photo, and video assets from Farm 360 agricultural sites." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/media" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/media" }],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(mediaQuery),
  component: Media,
  errorComponent: ({ error }) => <SiteLayout><div className="p-12">Failed: {error instanceof Error ? error.message : String(error)}</div></SiteLayout>,
  notFoundComponent: () => <SiteLayout><div className="p-12">Not found.</div></SiteLayout>,
});

const mediaQuery = {
  queryKey: ["media-all"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("media")
      .select("*, projects(name,slug)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};

function Media() {
  const { data: items } = useSuspenseQuery(mediaQuery);
  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow">Media Center</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
            Drone footage, on-site photography, and project visuals.
          </h1>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((m) => (
              <figure key={m.id} className="group border border-rule bg-background">
                <div className="aspect-[4/3] overflow-hidden bg-bone">
                  <img src={m.url} alt={m.caption ?? ""} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <figcaption className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{m.caption}</p>
                    <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{(m as { projects?: { name?: string } }).projects?.name}</p>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{m.type}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
