import { Link } from "@tanstack/react-router";
import { useState } from "react";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/investment-model", label: "Investment Model" },
  { to: "/insights", label: "Insights" },
  { to: "/media", label: "Media" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-rule/70 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-7 w-7 items-center justify-center bg-forest text-bone font-display text-[13px] font-semibold tracking-tighter">F</span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
            Farm 360 <span className="text-muted-foreground font-normal">Ltd</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-forest"
              activeProps={{ className: "font-mono text-[11px] uppercase tracking-[0.16em] text-forest" }}
              activeOptions={{ exact: n.to === "/" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            to="/contact"
            className="inline-flex h-9 items-center bg-forest px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone transition-colors hover:bg-forest-deep"
          >
            Request Partnership
          </Link>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center border border-rule lg:hidden"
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
                className="py-3 font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground"
                activeProps={{ className: "py-3 font-mono text-[12px] uppercase tracking-[0.16em] text-forest" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex h-10 items-center justify-center bg-forest px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-bone"
            >
              Request Partnership
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href="https://wa.me/message/T6VO2MIFOOJ6L1"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 items-center justify-center border border-rule font-mono text-[11px] uppercase tracking-[0.16em] text-ink"
              >
                WhatsApp
              </a>
              <a
                href="https://www.facebook.com/share/197sLYcCUm/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex h-10 items-center justify-center border border-rule font-mono text-[11px] uppercase tracking-[0.16em] text-ink"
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
