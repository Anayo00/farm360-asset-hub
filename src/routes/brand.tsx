import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { useState } from "react";

export const Route = createFileRoute("/brand")({
  head: () => ({
    meta: [
      { title: "Brand Guide — Farm 360 Ltd" },
      {
        name: "description",
        content:
          "Download the Farm 360 Ltd brand guide — logo usage, colour palette, typography, and voice standards for media and partners.",
      },
      { property: "og:title", content: "Brand Guide — Farm 360 Ltd" },
      { property: "og:description", content: "Official brand assets and usage standards for Farm 360 Ltd." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/brand" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/brand" }],
  }),
  component: Brand,
});

const PALETTE = [
  { name: "Forest", hex: "#0F5D31", role: "Primary" },
  { name: "Forest Deep", hex: "#0A4023", role: "Primary Dark" },
  { name: "Sage", hex: "#1E7D4D", role: "Support" },
  { name: "Gold", hex: "#C9A227", role: "Accent" },
  { name: "Ink", hex: "#1D1D1D", role: "Text" },
  { name: "Off-white", hex: "#F7F6F2", role: "Background" },
] as const;

function Brand() {
  const [loading, setLoading] = useState(false);

  async function download() {
    setLoading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();

      // Cover
      doc.setFillColor(10, 64, 35);
      doc.rect(0, 0, W, H, "F");
      doc.setFillColor(201, 162, 39);
      doc.rect(0, H - 8, W, 8, "F");
      doc.setTextColor(247, 246, 242);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("FARM 360 LTD", 48, 72);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text("Brand & Identity Guide  ·  v1.0  ·  Lagos, Nigeria", 48, 90);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(44);
      doc.text("Brand", 48, H / 2 - 20);
      doc.text("Guide", 48, H / 2 + 30);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text("Institutional agricultural asset development.", 48, H - 60);

      // Section: Logo
      doc.addPage();
      doc.setTextColor(29, 29, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("01  ·  LOGO", 48, 60);
      doc.setFontSize(28);
      doc.text("The Farm 360 Mark", 48, 100);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        "The mark pairs the wordmark FARM 360 with a gold seal. Never rotate,\nrecolour, or set on cluttered imagery. Maintain clear space equal to the\nheight of the '3' on all sides.",
        48,
        130,
      );
      // Sample lockup
      doc.setFillColor(247, 246, 242);
      doc.rect(48, 180, W - 96, 160, "F");
      doc.setFillColor(201, 162, 39);
      doc.rect(72, 220, 60, 60, "F");
      doc.setFillColor(29, 29, 29);
      doc.circle(102, 250, 8, "S");
      doc.setTextColor(29, 29, 29);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("FARM 360", 150, 260);

      // Palette
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("02  ·  COLOUR PALETTE", 48, 60);
      doc.setFontSize(28);
      doc.text("Institutional Palette", 48, 100);
      const swW = (W - 96) / 3;
      PALETTE.forEach((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = 48 + col * swW;
        const y = 140 + row * 150;
        const r = parseInt(c.hex.slice(1, 3), 16);
        const g = parseInt(c.hex.slice(3, 5), 16);
        const b = parseInt(c.hex.slice(5, 7), 16);
        doc.setFillColor(r, g, b);
        doc.rect(x + 6, y, swW - 12, 90, "F");
        doc.setTextColor(29, 29, 29);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.text(c.name, x + 6, y + 110);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.text(`${c.hex}  ·  ${c.role}`, x + 6, y + 124);
      });

      // Typography
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("03  ·  TYPOGRAPHY", 48, 60);
      doc.setFontSize(28);
      doc.text("Inter for everything", 48, 100);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        "Display and body use Inter. Monospace details use JetBrains Mono for\neyebrow labels and metric values. Track display type -0.02em.",
        48,
        130,
      );
      doc.setFont("helvetica", "bold");
      doc.setFontSize(40);
      doc.text("Display 40 / Bold", 48, 210);
      doc.setFontSize(22);
      doc.text("Heading 22 / Semibold", 48, 260);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.text("Body 12 / Regular — long-form investor communication.", 48, 300);
      doc.setFontSize(9);
      doc.text("EYEBROW · 9 · UPPERCASE · MONO", 48, 330);

      // Voice
      doc.addPage();
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text("04  ·  VOICE", 48, 60);
      doc.setFontSize(28);
      doc.text("Institutional. Precise. Restrained.", 48, 100);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      const rules = [
        "Do — use factual, data-forward language grounded in operating detail.",
        "Do — reference asset class, mandate, vintage, allocation, and horizon.",
        "Do — attribute figures with reporting period and source.",
        "Don't — use rural, folkloric, or agrarian romanticism.",
        "Don't — use promotional superlatives ('world-class', 'revolutionary').",
        "Don't — imply guaranteed returns or fixed-yield outcomes.",
      ];
      rules.forEach((r, i) => {
        doc.text(r, 48, 150 + i * 26);
      });

      // Contact
      doc.setFillColor(247, 246, 242);
      doc.rect(48, H - 140, W - 96, 90, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 93, 49);
      doc.text("BRAND ENQUIRIES", 64, H - 110);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.setTextColor(29, 29, 29);
      doc.text("info@farm360.com  ·  Lagos, Nigeria", 64, H - 88);
      doc.text("Facebook · WhatsApp · farm360-asset-hub.lovable.app", 64, H - 68);

      doc.save("Farm360_Brand_Guide_v1.pdf");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SiteLayout>
      <section className="px-4 pt-10 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-forest-deep px-8 py-20 text-white sm:px-14 sm:py-24">
          <div className="absolute -right-32 top-0 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
          <div className="relative grid gap-10 md:grid-cols-2 md:items-end">
            <div>
              <p className="eyebrow !text-gold">Brand Guide</p>
              <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
                Identity, palette, typography and voice.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70">
                For journalists, partners, and portfolio companies representing
                Farm 360 in print, web, or investor communication.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={download}
                  disabled={loading}
                  className="inline-flex h-12 items-center rounded-full bg-gold px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-forest-deep transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {loading ? "Preparing…" : "Download PDF Guide ↓"}
                </button>
                <a
                  href="mailto:info@farm360.com?subject=Brand%20asset%20request"
                  className="inline-flex h-12 items-center rounded-full border border-white/20 px-6 font-mono text-[11px] uppercase tracking-[0.18em] text-white hover:bg-white/10"
                >
                  Request logo files
                </a>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 rotate-3 items-center justify-center rounded-lg bg-gold">
                  <span className="h-5 w-5 rounded-full border-2 border-forest-deep" />
                </span>
                <span className="font-display text-3xl font-extrabold tracking-tighter text-white">
                  FARM <span className="text-gold">360</span>
                </span>
              </div>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">
                Primary Lockup · Gold on Forest Deep
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="eyebrow gold-rule">Colour Palette</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PALETTE.map((c) => (
            <div key={c.hex} className="overflow-hidden rounded-2xl border border-rule bg-white">
              <div className="h-32" style={{ background: c.hex }} />
              <div className="flex items-center justify-between p-5">
                <div>
                  <p className="font-display text-base font-semibold text-ink">{c.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    {c.role}
                  </p>
                </div>
                <span className="font-mono text-xs text-ink">{c.hex}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
        <h2 className="eyebrow gold-rule">Voice & Tone</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-rule bg-white p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-forest">Do</p>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              <li>Factual, data-forward, grounded in operations.</li>
              <li>Reference mandate, vintage, allocation, horizon.</li>
              <li>Attribute figures with reporting period.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-rule bg-white p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-destructive">Don't</p>
            <ul className="mt-4 space-y-3 text-sm text-ink">
              <li>Rural, folkloric, or agrarian romanticism.</li>
              <li>Promotional superlatives ("world-class").</li>
              <li>Imply guaranteed returns or fixed yields.</li>
            </ul>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
