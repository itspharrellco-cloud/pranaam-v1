import { ButtonLink } from "@/components/ui/ButtonLink";
import { cta } from "@/content/copy";
import { CTA_HREF, CTA_LABEL, site } from "@/content/site";

/** Dark band with a chamfered bottom-right corner. */
export function CtaBand({ id = "cta" }: { id?: string }) {
  return (
    <section
      className="theme-dark cut-br relative section-y"
      style={{ ["--cut" as string]: "clamp(32px, 5vw, 72px)" }}
      aria-labelledby={`${id}-title`}
    >
      <div className="wrap flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <h2 id={`${id}-title`} className="display t-hero max-w-[12ch]">
          {cta.title}
        </h2>
        <div className="flex flex-col items-start gap-5 md:items-end">
          <ButtonLink href={CTA_HREF} cta={`${id}-band`}>
            {CTA_LABEL}
          </ButtonLink>
          <a href={site.phone.href} className="link text-fg-muted">
            {cta.call}
          </a>
        </div>
      </div>
    </section>
  );
}
