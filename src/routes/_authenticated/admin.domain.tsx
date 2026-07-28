import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authenticated/admin/domain")({
  component: AdminDomain,
});

const CUSTOM_DOMAIN = "farm360.com";
const A_RECORD = "185.158.133.1";
const TXT_NAME = "_lovable";

type StepState = "pending" | "active" | "done";

function AdminDomain() {
  const [host, setHost] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [customDomain, setCustomDomain] = useState(CUSTOM_DOMAIN);

  useEffect(() => {
    if (typeof window !== "undefined") setHost(window.location.hostname);
  }, []);

  const isCustom =
    host === customDomain || host.endsWith(`.${customDomain}`);

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  const steps: { s: StepState; k: string; t: string; d: string }[] = [
    {
      s: "done",
      k: "publish",
      t: "Publish the project",
      d: "Publish from the top-right → the .lovable.app URL becomes available.",
    },
    {
      s: isCustom ? "done" : "active",
      k: "connect",
      t: "Connect the domain",
      d: "Open Project Settings → Domains → Connect Domain and enter farm360.com plus www.farm360.com.",
    },
    {
      s: isCustom ? "done" : "pending",
      k: "dns",
      t: "Add DNS records at your registrar",
      d: "Add the A and TXT records below. Propagation can take up to 72 hours.",
    },
    {
      s: isCustom ? "done" : "pending",
      k: "ssl",
      t: "SSL provisioning",
      d: "Lovable issues a Let's Encrypt certificate automatically after verification.",
    },
  ];

  return (
    <AdminShell>
      <div className="flex flex-col gap-2">
        <p className="eyebrow">Infrastructure</p>
        <h1 className="font-display text-3xl font-semibold text-ink">Domain Provisioning</h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Configure Farm 360's public custom domain. Follow the steps and add the DNS
          records at your registrar. The banner across admin will update automatically
          once traffic is served from {customDomain}.
        </p>
      </div>

      {/* Current status */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <StatusCard
          label="Serving From"
          value={host || "—"}
          tone={isCustom ? "good" : "warn"}
        />
        <StatusCard
          label="Custom Domain"
          value={customDomain}
          tone={isCustom ? "good" : "muted"}
        />
        <StatusCard
          label="SSL"
          value={isCustom ? "Active" : "Pending"}
          tone={isCustom ? "good" : "muted"}
        />
      </div>

      {/* Domain input */}
      <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-rule bg-background p-6 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="eyebrow">Target domain</label>
          <input
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value.trim())}
            className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm focus:border-ink focus:outline-none"
          />
        </div>
        <p className="text-xs text-muted-foreground sm:max-w-sm">
          Update this if you're onboarding an additional Farm 360 property (e.g. an IR
          subdomain such as <span className="font-mono">ir.farm360.com</span>).
        </p>
      </div>

      {/* Steps */}
      <ol className="mt-10 space-y-4">
        {steps.map((s, i) => (
          <li
            key={s.k}
            className={`flex gap-5 rounded-2xl border p-6 ${
              s.s === "active"
                ? "border-forest bg-forest-soft"
                : s.s === "done"
                  ? "border-rule bg-background"
                  : "border-rule bg-bone/40"
            }`}
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[12px] ${
                s.s === "done"
                  ? "bg-forest text-bone"
                  : s.s === "active"
                    ? "bg-gold text-forest-deep"
                    : "border border-rule text-muted-foreground"
              }`}
            >
              {s.s === "done" ? "✓" : i + 1}
            </div>
            <div>
              <p className="font-display text-base font-semibold text-ink">{s.t}</p>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* DNS records */}
      <div className="mt-10 rounded-2xl border border-rule bg-background">
        <div className="border-b border-rule px-6 py-4">
          <p className="eyebrow">DNS Records</p>
          <h2 className="mt-1 font-display text-xl font-semibold text-ink">
            Add these at your registrar
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-rule bg-bone/50 text-left">
              <tr>
                <Th>Type</Th>
                <Th>Name</Th>
                <Th>Value</Th>
                <Th>TTL</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              <Row type="A" name="@" value={A_RECORD} k="a1" copied={copied} onCopy={copy} />
              <Row type="A" name="www" value={A_RECORD} k="a2" copied={copied} onCopy={copy} />
              <Row
                type="TXT"
                name={TXT_NAME}
                value={`lovable_verify=${customDomain.replace(/[^a-z0-9]/gi, "-")}`}
                k="txt"
                copied={copied}
                onCopy={copy}
              />
            </tbody>
          </table>
        </div>
        <p className="border-t border-rule px-6 py-4 text-xs text-muted-foreground">
          The exact TXT verification value is shown in <span className="font-mono">Project Settings → Domains</span> when you begin the connect flow. Copy from there if it differs.
        </p>
      </div>
    </AdminShell>
  );
}

function StatusCard({ label, value, tone }: { label: string; value: string; tone: "good" | "warn" | "muted" }) {
  const dot = tone === "good" ? "bg-forest" : tone === "warn" ? "bg-gold" : "bg-muted-foreground/40";
  return (
    <div className="rounded-2xl border border-rule bg-background p-5">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        <p className="eyebrow">{label}</p>
      </div>
      <p className="mt-3 font-display text-lg font-semibold text-ink break-all">{value}</p>
    </div>
  );
}

function Row({
  type,
  name,
  value,
  k,
  copied,
  onCopy,
}: {
  type: string;
  name: string;
  value: string;
  k: string;
  copied: string | null;
  onCopy: (v: string, k: string) => void;
}) {
  return (
    <tr className="border-b border-rule">
      <td className="px-4 py-3">
        <span className="border border-rule bg-forest-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-forest">
          {type}
        </span>
      </td>
      <td className="px-4 py-3 font-mono text-xs text-ink">{name}</td>
      <td className="px-4 py-3 font-mono text-xs text-ink break-all">{value}</td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">3600</td>
      <td className="px-4 py-3 text-right">
        <button
          onClick={() => onCopy(value, k)}
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-forest hover:text-forest-deep"
        >
          {copied === k ? "Copied" : "Copy"}
        </button>
      </td>
    </tr>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return (
    <th className="px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
      {children}
    </th>
  );
}
