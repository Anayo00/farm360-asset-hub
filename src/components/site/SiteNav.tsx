import { Link } from "@tanstack/react-router";
import { useState } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/investment-model", label: "Investment" },
  { to: "/investors", label: "Investors" },
  { to: "/insights", label: "Insights" },
  { to: "/media", label: "Media" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-rule/60 bg-background/85 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 rotate-3 items-center justify-center rounded-lg bg-gold shadow-sm">
            <span className="h-4 w-4 rounded-full border-2 border-ink" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tighter text-ink">
            FARM <span className="text-gold">360</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="border-b-2 border-transparent pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-ink/60 transition-colors hover:border-gold hover:text-ink"
              activeProps={{ className: "border-b-2 border-gold pb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-ink" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/contact"
            className="inline-flex h-11 items-center rounded-full bg-ink px-6 text-[11px] font-bold uppercase tracking-[0.18em] text-background shadow-lg transition-all hover:bg-forest active:scale-95"
          >
            Partner With Us
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule lg:hidden"
        >
          <div className="space-y-1.5">
            <span className="block h-px w-4 bg-ink" />
            <span className="block h-px w-4 bg-ink" />
            <span className="block h-px w-4 bg-ink" />
          </div>
        </button>
      </div>

      {open && (
        <div className="border-t border-rule bg-background lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-6 py-4">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="py-3 text-[12px] font-bold uppercase tracking-[0.18em] text-ink/70"
                activeProps={{ className: "py-3 text-[12px] font-bold uppercase tracking-[0.18em] text-forest" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-ink px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-background"
            >
              Partner With Us
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href="https://wa.me/message/T6VO2MIFOOJ6L1"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-rule text-[11px] font-bold uppercase tracking-[0.18em] text-ink"
              >
                WhatsApp
              </a>
              <a
                href="https://www.facebook.com/share/197sLYcCUm/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-rule text-[11px] font-bold uppercase tracking-[0.18em] text-ink"
              >
                Facebook
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
