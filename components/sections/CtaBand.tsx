import { ButtonLink } from "@/components/ui/ButtonLink";
import { cta } from "@/content/copy";
import { CTA_HREF, CTA_LABEL, site } from "@/content/site";

/** Dark closing band: one big question, the consult button and every way to reach us. */
export function CtaBand({ id = "cta" }: { id?: string }) {
  const a = site.address;
  const rows = [
    { term: "Phone", value: site.phone.display, href: site.phone.href },
    { term: "WhatsApp", value: site.whatsapp.display, href: site.whatsapp.href, external: true },
    { term: "Email", value: site.email.display, href: site.email.href },
  ];
  return (
    <section className="theme-dark section-y" aria-labelledby={`${id}-title`}>
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="flex flex-col items-start gap-8 lg:col-span-7">
          <p className="label">{cta.label}</p>
          <h2 id={`${id}-title`} className="display t-hero max-w-[12ch]">
            {cta.title}
          </h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={CTA_HREF} size="lg" cta={`${id}-band`}>
              {CTA_LABEL}
            </ButtonLink>
            <ButtonLink href={site.phone.href} size="lg" variant="outline" cta={`${id}-call`}>
              {cta.callShort}
            </ButtonLink>
          </div>
        </div>

        <dl className="lg:col-span-5">
          {rows.map((r) => (
            <div key={r.term} className="flex justify-between gap-4 border-t border-hair py-4">
              <dt className="text-fg-muted">{r.term}</dt>
              <dd className="text-right font-semibold">
                <a
                  href={r.href}
                  className="link"
                  {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {r.value}
                  {r.external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-y border-hair py-4">
            <dt className="text-fg-muted">Address</dt>
            <dd className="text-right font-semibold">
              {a.unit}, {a.street}
              <br />
              {a.city}, {a.regionCode} {a.postalCode}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
