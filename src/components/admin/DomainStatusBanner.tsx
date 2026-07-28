import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

type Status = "checking" | "active" | "preview" | "offline";

const CUSTOM_DOMAIN = "farm360.com";
const PREVIEW_HOST = "farm360-asset-hub.lovable.app";

export function DomainStatusBanner() {
  const [status, setStatus] = useState<Status>("checking");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const host = window.location.hostname;
    if (host === CUSTOM_DOMAIN || host.endsWith(`.${CUSTOM_DOMAIN}`)) {
      setStatus("active");
    } else if (host.includes("lovable.app")) {
      setStatus("preview");
    } else {
      setStatus("offline");
    }
    setDismissed(window.sessionStorage.getItem("farm360.domainBanner.dismissed") === "1");
  }, []);

  if (dismissed || status === "checking" || status === "active") return null;

  const dot =
    status === "preview" ? "bg-gold" : "bg-destructive";
  const label =
    status === "preview"
      ? "Preview environment"
      : "No custom domain connected";
  const msg =
    status === "preview"
      ? `Serving from ${PREVIEW_HOST}. Connect ${CUSTOM_DOMAIN} to publish under the Farm 360 brand.`
      : `Custom domain ${CUSTOM_DOMAIN} is not resolving to Farm 360. Review setup.`;

  function dismiss() {
    window.sessionStorage.setItem("farm360.domainBanner.dismissed", "1");
    setDismissed(true);
  }

  return (
    <div className="border-b border-rule bg-forest-deep text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full sm:mt-0 ${dot} animate-pulse`} />
          <div className="text-sm">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-gold">
              {label}
            </span>
            <span className="ml-2 text-white/80">{msg}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/admin/domain"
            className="inline-flex h-9 items-center rounded-full bg-gold px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-forest-deep hover:-translate-y-0.5 transition-transform"
          >
            Manage domain →
          </Link>
          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/60 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
