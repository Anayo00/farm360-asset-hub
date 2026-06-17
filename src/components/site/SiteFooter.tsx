import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="border-t border-rule bg-ink text-bone">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center bg-bone text-ink font-display text-[13px] font-semibold">F</span>
              <span className="font-display text-[15px] font-semibold tracking-tight">Farm 360 Ltd</span>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-bone/70">
              An agricultural asset development company building structured, reportable, income-generating farmland and plantation assets across Africa.
            </p>
            <p className="eyebrow mt-8 !text-bone/50">Registered office</p>
            <p className="mt-2 text-sm text-bone/80">Nairobi, Kenya</p>
          </div>

          <div className="md:col-span-3">
            <p className="eyebrow !text-bone/50">Platform</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/projects" className="text-bone/80 hover:text-bone">Projects</Link></li>
              <li><Link to="/investment-model" className="text-bone/80 hover:text-bone">Investment Model</Link></li>
              <li><Link to="/insights" className="text-bone/80 hover:text-bone">Insights</Link></li>
              <li><Link to="/media" className="text-bone/80 hover:text-bone">Media Center</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow !text-bone/50">Company</p>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link to="/about" className="text-bone/80 hover:text-bone">About</Link></li>
              <li><Link to="/contact" className="text-bone/80 hover:text-bone">Contact</Link></li>
              <li><Link to="/auth" className="text-bone/80 hover:text-bone">Operator Login</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow !text-bone/50">Verification</p>
            <p className="mt-4 text-sm text-bone/80">
              Physical site visits available. Contact our Partnerships team.
            </p>
          </div>
        </div>

        <div className="hairline mt-16 !border-bone/15 pt-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/50">
            © {new Date().getFullYear()} Farm 360 Ltd · All rights reserved
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bone/50">
            Agricultural Asset Development · Africa
          </p>
        </div>
      </div>
    </footer>
  );
}
