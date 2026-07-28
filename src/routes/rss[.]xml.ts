import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://farm360-asset-hub.lovable.app";

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type Item = {
  title: string;
  link: string;
  description: string;
  category: string;
  pubDate: string;
  guid: string;
};

export const Route = createFileRoute("/rss.xml")({
  server: {
    handlers: {
      GET: async () => {
        const items: Item[] = [];

        try {
          const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
          const key =
            process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
          if (url && key) {
            const sb = createClient(url, key, { auth: { persistSession: false } });
            const [insights, reports] = await Promise.all([
              sb
                .from("insights")
                .select("id,title,slug,excerpt,category,published_at")
                .eq("is_published", true)
                .order("published_at", { ascending: false })
                .limit(30),
              sb
                .from("reports")
                .select("id,title,summary,period_label,published_at,pdf_url")
                .eq("is_public", true)
                .order("published_at", { ascending: false })
                .limit(30),
            ]);

            for (const i of insights.data ?? []) {
              const d = new Date(String(i.published_at));
              items.push({
                title: String(i.title ?? "Insight"),
                link: `${BASE_URL}/insights`,
                description: String(i.excerpt ?? ""),
                category: String(i.category ?? "Insight"),
                pubDate: d.toUTCString(),
                guid: `${BASE_URL}/insights#${i.id}`,
              });
            }
            for (const r of reports.data ?? []) {
              const d = new Date(String(r.published_at));
              items.push({
                title: `${r.title}${r.period_label ? ` — ${r.period_label}` : ""}`,
                link: r.pdf_url ? String(r.pdf_url) : `${BASE_URL}/insights`,
                description: String(r.summary ?? ""),
                category: "Report",
                pubDate: d.toUTCString(),
                guid: `${BASE_URL}/reports#${r.id}`,
              });
            }
          }
        } catch {
          // best-effort
        }

        items.sort((a, b) => +new Date(b.pubDate) - +new Date(a.pubDate));

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
          `<channel>`,
          `  <title>Farm 360 — Insights &amp; Reports</title>`,
          `  <link>${BASE_URL}/insights</link>`,
          `  <description>Research, portfolio briefs, and quarterly reporting from Farm 360 Ltd.</description>`,
          `  <language>en</language>`,
          `  <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
          `  <atom:link href="${BASE_URL}/rss.xml" rel="self" type="application/rss+xml" />`,
          ...items.map((it) =>
            [
              `  <item>`,
              `    <title>${esc(it.title)}</title>`,
              `    <link>${esc(it.link)}</link>`,
              `    <guid isPermaLink="false">${esc(it.guid)}</guid>`,
              `    <category>${esc(it.category)}</category>`,
              `    <pubDate>${it.pubDate}</pubDate>`,
              `    <description>${esc(it.description)}</description>`,
              `  </item>`,
            ].join("\n"),
          ),
          `</channel>`,
          `</rss>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/rss+xml; charset=utf-8",
            "Cache-Control": "public, max-age=1800",
          },
        });
      },
    },
  },
});
