import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Farm 360 — Investor & Partnership Inquiries" },
      { name: "description", content: "Reach Farm 360 Ltd in Lagos, Nigeria for investor inquiries, partnership requests, land offers, and supervised site visits. Email info@farm360.com." },
      { property: "og:title", content: "Contact Farm 360 — Investor & Partnership Inquiries" },
      { property: "og:description", content: "Investor relations, partnerships, and land-offer inquiries for Farm 360 Ltd from our Lagos, Nigeria office." },
      { property: "og:url", content: "https://farm360-asset-hub.lovable.app/contact" },
    ],
    links: [{ rel: "canonical", href: "https://farm360-asset-hub.lovable.app/contact" }],
  }),
  component: Contact,
});

type LeadType = "investor" | "partnership" | "land_offer" | "general";

function Contact() {
  const [type, setType] = useState<LeadType>("investor");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim() || null,
      organization: String(fd.get("organization") || "").trim() || null,
      message: String(fd.get("message") || "").trim() || null,
      type,
    };
    if (!payload.name || !payload.email) {
      setStatus("error");
      setErrorMsg("Name and email are required.");
      return;
    }
    const { error } = await supabase.from("leads").insert(payload);
    if (error) {
      setStatus("error");
      setErrorMsg(error.message);
      return;
    }
    setStatus("success");
    (e.target as HTMLFormElement).reset();
  }

  return (
    <SiteLayout>
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <p className="eyebrow gold-rule">Contact</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-6xl">
            Investor, partnership, and land offer inquiries.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground">
            We respond to qualified institutional and partnership inquiries within five business days from our Lagos office.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <p className="eyebrow">Direct</p>
            <dl className="mt-4 space-y-5 text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Head Office</dt>
                <dd className="mt-1 text-ink">Lagos, Nigeria</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">General</dt>
                <dd className="mt-1"><a href="mailto:info@farm360.com" className="text-forest hover:underline">info@farm360.com</a></dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Partnerships</dt>
                <dd className="mt-1"><a href="mailto:info@farm360.com" className="text-forest hover:underline">info@farm360.com</a></dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Investor Relations</dt>
                <dd className="mt-1"><a href="mailto:info@farm360.com" className="text-forest hover:underline">info@farm360.com</a></dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">WhatsApp</dt>
                <dd className="mt-1">
                  <a href="https://wa.me/message/T6VO2MIFOOJ6L1" target="_blank" rel="noopener noreferrer" className="text-forest hover:underline">
                    Message us on WhatsApp →
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">Facebook</dt>
                <dd className="mt-1">
                  <a href="https://www.facebook.com/share/197sLYcCUm/" target="_blank" rel="noopener noreferrer" className="text-forest hover:underline">
                    facebook.com/farm360 →
                  </a>
                </dd>
              </div>
            </dl>
            <div className="hairline mt-10 pt-6">
              <p className="text-xs text-muted-foreground">
                Submissions are routed to our partnerships team and acknowledged within five business days. Site visits are available for qualified investors.
              </p>
            </div>
          </aside>

          <form onSubmit={onSubmit} className="lg:col-span-8 border border-rule bg-background p-6 md:p-10 space-y-6">
            <div>
              <label className="eyebrow">Inquiry type</label>
              <div className="mt-3 grid grid-cols-2 gap-px bg-rule md:grid-cols-4">
                {(["investor", "partnership", "land_offer", "general"] as LeadType[]).map((k) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setType(k)}
                    className={`px-3 py-3 font-mono text-[11px] uppercase tracking-[0.16em] ${type === k ? "bg-forest text-bone" : "bg-background text-ink hover:bg-bone/60"}`}
                  >
                    {k.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Full name" name="name" required />
              <Field label="Email" name="email" type="email" required />
              <Field label="Phone" name="phone" />
              <Field label="Organization" name="organization" />
            </div>

            <div>
              <label className="eyebrow">Message</label>
              <textarea
                name="message"
                rows={5}
                className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none"
                placeholder="Tell us about your inquiry..."
              />
            </div>

            {status === "error" && <p className="text-sm text-destructive">{errorMsg}</p>}
            {status === "success" && <p className="text-sm text-forest">Thank you — your inquiry has been submitted.</p>}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex h-11 items-center bg-forest px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-bone hover:bg-forest-deep disabled:opacity-60"
            >
              {status === "submitting" ? "Submitting…" : "Submit inquiry →"}
            </button>
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, name, type = "text", required }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <div>
      <label className="eyebrow">{label}{required && " *"}</label>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-2 w-full border border-rule bg-background px-3 py-2 text-sm text-ink focus:border-forest focus:outline-none"
      />
    </div>
  );
}
