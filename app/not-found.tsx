import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CTA_HREF, CTA_LABEL, site } from "@/content/site";
import { ScrollMotion } from "@/components/motion/ScrollMotion";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="theme-dark relative">
      <div className="wrap flex min-h-[80svh] flex-col justify-center pt-16 pb-24">
        <p className="label">Error 404</p>
        <h1 className="display t-hero mt-6 max-w-[14ch]">This page took a wrong turn.</h1>
        <p className="t-lead mt-8 max-w-[44ch] text-fg-muted">
          The address may have changed. Head back home, or tell us about your load.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <ButtonLink href={CTA_HREF} variant="outline" cta="404">
            {CTA_LABEL}
          </ButtonLink>
        </div>
        <p className="mt-10 text-fg-muted">
          Or call{" "}
          <a href={site.phone.href} className="link">
            {site.phone.display}
          </a>
        </p>
      </div>
      <ScrollMotion />
    </section>
  );
}
