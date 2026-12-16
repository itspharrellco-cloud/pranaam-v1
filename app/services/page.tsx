import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { JumpLinks } from "@/components/services/JumpLinks";
import { ConsultForm } from "@/components/services/ConsultForm";
import { Label } from "@/components/ui/Label";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { services } from "@/content/copy";
import { CTA_HREF, CTA_LABEL, fullAddress, mapsUrl, site } from "@/content/site";
import { ScrollMotion } from "@/components/motion/ScrollMotion";

export const metadata: Metadata = {
  title: "Services and contact",
  description: `Long haul, short haul and dedicated fleet trucking, ${site.facility.size} of cross-dock and storage, and local pickup and delivery with power tailgates in ${site.city}. Book a freight consult.`,
  alternates: { canonical: "/services" },
  openGraph: { url: "/services" },
};

const themes = ["theme-light", "theme-mist", "theme-light"] as const;

export default function ServicesPage() {
  const { hero, jump, blocks, consult } = services;
  return (
    <>
      <PageHero label={hero.label} title={hero.h1} line={hero.line} />
      <JumpLinks items={jump} />

      {blocks.map((b, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={b.id} id={b.id} className={`${themes[i]} section-y`} aria-labelledby={`${b.id}-title`}>
            <div className="wrap grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
              <div className={`lg:col-span-6 ${flip ? "lg:order-2 lg:col-start-7" : ""}`}>
                <Photo name={b.image} sizes="(min-width: 1024px) 48vw, 100vw" className="aspect-[4/3]" />
              </div>
              <div className={`lg:col-span-5 ${flip ? "lg:order-1" : "lg:col-start-8"}`}>
                <Label text={`0${i + 1} / ${b.label}`} />
                <h2 id={`${b.id}-title`} className="display t-section mt-5">
                  {b.title}
                </h2>
                <p className="t-lead mt-6 text-fg-muted">{b.text}</p>
                <h3 className="label label--plain mt-10 text-fg-muted">Good for</h3>
                <ul className="mt-4 border-t border-hair">
                  {b.goodFor.map((g) => (
                    <li key={g} className="flex items-center gap-4 border-b border-hair py-3.5">
                      <span className="block size-1.5 flex-none bg-accent" aria-hidden="true" />
                      {g}
                    </li>
                  ))}
                </ul>
                <div className="mt-10">
                  <ButtonLink href={CTA_HREF} cta={`service-${b.id}`}>
                    {CTA_LABEL}
                  </ButtonLink>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section id="consult" className="theme-mist section-y" aria-labelledby="consult-title">
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Label text={consult.label} />
            <h2 id="consult-title" className="display t-section mt-5">
              {consult.title}
            </h2>
            <p className="t-lead mt-6 max-w-[34ch] text-fg-muted">{consult.line}</p>

            <dl className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <dt className="label label--plain text-muted">Phone</dt>
                <dd className="mt-1.5">
                  <a href={site.phone.href} className="link t-sub">
                    {site.phone.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label label--plain text-muted">WhatsApp</dt>
                <dd className="mt-1.5">
                  <a href={site.whatsapp.href} className="link" target="_blank" rel="noopener noreferrer">
                    {site.whatsapp.display}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label label--plain text-muted">Email</dt>
                <dd className="mt-1.5">
                  <a href={site.email.href} className="link break-all">
                    {site.email.display}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="label label--plain text-muted">Address</dt>
                <dd className="mt-1.5">
                  <a href={mapsUrl} className="link" target="_blank" rel="noopener noreferrer">
                    {fullAddress}
                    <span className="sr-only"> (opens Google Maps in a new tab)</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <ConsultForm />
          </div>
        </div>
      </section>
      <ScrollMotion />
    </>
  );
}
