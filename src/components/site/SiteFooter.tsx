import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-forest-deep text-bone">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center bg-bone text-forest-deep font-display text-[13px] font-semibold">F</span>
              <span className="font-display text-[15px] font-semibold tracking-tight">Farm 360 Ltd</span>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-bone/70">
              An agricultural asset development and management company structuring farmland, plantation systems, and agribusiness infrastructure as institutional-grade assets across Nigeria and West Africa.
            </p>
            <p className="eyebrow mt-8 !text-bone/50">Registered office</p>
            <p className="mt-2 text-sm text-bone/85">Lagos, Nigeria</p>
            <p className="mt-1 text-sm text-bone/85">
              <a href="mailto:info@farm360.com" className="hover:text-gold">info@farm360.com</a>
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href="https://wa.me/message/T6VO2MIFOOJ6L1"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center border border-bone/20 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-bone/85 hover:border-gold hover:text-gold"
              >
                WhatsApp
              </a>
              <a
                href="https://www.facebook.com/share/197sLYcCUm/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center border border-bone/20 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-bone/85 hover:border-gold hover:text-gold"
              >
                Facebook
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow !text-bone/50">Platform</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/projects" className="text-bone/80 hover:text-gold">Projects</Link></li>
              <li><Link to="/investment-model" className="text-bone/80 hover:text-gold">Investment Model</Link></li>
              <li><Link to="/investors" className="text-bone/80 hover:text-gold">Investor Relations</Link></li>
              <li><Link to="/insights" className="text-bone/80 hover:text-gold">Insights & Reports</Link></li>
              <li><Link to="/media" className="text-bone/80 hover:text-gold">Media Center</Link></li>
              <li><Link to="/brand" className="text-bone/80 hover:text-gold">Brand Guide</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow !text-bone/50">Company</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/about" className="text-bone/80 hover:text-gold">About</Link></li>
              <li><Link to="/contact" className="text-bone/80 hover:text-gold">Contact</Link></li>
              <li><Link to="/auth" className="text-bone/80 hover:text-gold">Operator Login</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow !text-bone/50">Verification</p>
            <p className="mt-4 text-sm text-bone/80">
              Physical site visits available for qualified partners.
            </p>
          </div>
        </div>

        <div className="hairline mt-16 !border-bone/15 pt-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/55">
            © {new Date().getFullYear()} Farm 360 Ltd · All rights reserved
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/55">
            Agricultural Asset Development · Nigeria
          </p>
        </div>
      </div>
    </footer>
  );
}
