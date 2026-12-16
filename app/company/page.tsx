import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { CtaBand } from "@/components/sections/CtaBand";
import { Certifications, FleetNumbers } from "@/components/sections/Conditional";
import { Label } from "@/components/ui/Label";
import { Photo } from "@/components/ui/Photo";
import { Frame } from "@/components/ui/Frame";
import { ButtonLink, Arrow } from "@/components/ui/ButtonLink";
import { Roll } from "@/components/ui/Roll";
import { company } from "@/content/copy";
import { careersMailto, mapsUrl, site } from "@/content/site";
import { ScrollMotion } from "@/components/motion/ScrollMotion";

export const metadata: Metadata = {
  title: "Company",
  description: `${site.name} started in ${site.city} in ${site.founded}. Its own trucks, drivers, workshop and a ${site.facility.size} cross-dock. Careers for Class 1 and 5 tonne drivers.`,
  alternates: { canonical: "/company" },
  openGraph: { url: "/company" },
};

export default function CompanyPage() {
  const { hero, who, name, facility, uptime, careers } = company;
  return (
    <>
      <PageHero label={hero.label} title={hero.h1} line={hero.line}>
        <div className="wrap pb-[clamp(40px,5vw,72px)]">
          <Photo name="calgary" preload sizes="(min-width: 1440px) 1340px, 94vw" reveal={false} className="aspect-[16/9] md:aspect-[21/9]" />
        </div>
      </PageHero>

      {/* Who we are */}
      <section className="theme-light section-y" aria-labelledby="who-title">
        <div className="wrap grid gap-12 md:grid-cols-12 md:items-center md:gap-8">
          <div className="md:col-span-6">
            <Label text={who.label} as="h2" id="who-title" />
            <p className="t-statement mt-8 max-w-[22ch] text-[clamp(1.5rem,1.15rem+1.5vw,2.375rem)]">{who.text}</p>
          </div>
          {/* Client's real photo: shown no wider than 900px */}
          <div className="md:col-span-6">
            <Photo name="storefront" sizes="(min-width: 768px) 46vw, 100vw" className="aspect-[1059/615] w-full max-w-[900px]" />
          </div>
        </div>
      </section>

      {/* The name */}
      <section className="theme-light border-t border-line section-y" aria-labelledby="name-title">
        <div className="wrap">
          <Label text={name.label} />
          <h2 id="name-title" className="display mt-6 text-[clamp(3rem,0.5rem+10vw,10.5rem)] leading-[0.85] text-purple">
            {name.word}
          </h2>
          <p className="t-statement mt-8 max-w-[22ch] md:ml-[30%]">{name.line}</p>
        </div>
      </section>

      {/* The facility */}
      <section className="theme-mist section-y" aria-labelledby="facility-title">
        <div className="wrap">
          <Frame className="grid gap-10 p-6 md:grid-cols-12 md:gap-8 md:p-12">
            <div className="md:col-span-7">
              <Label text={facility.label} />
              <h2 id="facility-title" className="display mt-6 text-[clamp(2.5rem,4.2vw,5rem)] leading-[0.95]">
                {facility.figure}
              </h2>
            </div>
            <div className="flex flex-col justify-end gap-8 md:col-span-5">
              <p className="t-lead text-fg-muted">{facility.text}</p>
              <p className="not-italic">
                {site.address.unit}, {site.address.street}
                <br />
                {site.address.city}, {site.address.region} {site.address.postalCode}
              </p>
              <div>
                <ButtonLink href={mapsUrl} external>
                  {facility.button}
                </ButtonLink>
              </div>
            </div>
          </Frame>
        </div>
      </section>

      {/* Fleet and uptime */}
      <section className="theme-dark section-y" aria-labelledby="uptime-title">
        <div className="wrap">
          <Label text={uptime.label} as="h2" id="uptime-title" />
          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-8">
            {uptime.items.map((it, i) => (
              <div key={it.title} className="border-t border-hair pt-8">
                <span className="mono text-xs text-fg-muted">0{i + 1}</span>
                <h3 className="display t-section mt-4">{it.title}</h3>
                <p className="t-lead mt-5 max-w-[34ch] text-fg-muted">{it.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FleetNumbers />
      <Certifications />

      {/* Careers */}
      <section id="careers" className="theme-light section-y" aria-labelledby="careers-title">
        <div className="wrap grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Label text={careers.label} />
            <h2 id="careers-title" className="display t-section mt-5">
              {careers.title}
            </h2>
          </div>
          <ul className="border-t border-line md:col-span-8">
            {site.openRoles.map((role) => (
              <li key={role} className="flex flex-col gap-4 border-b border-line py-7 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="t-sub">{role}</h3>
                <a href={careersMailto(role)} className="btn btn--outline btn--sm self-start sm:self-auto">
                  <span>
                    <Roll text={careers.button} />
                    <span className="sr-only"> for {role}</span>
                  </span>
                  <Arrow className="btn__arrow" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand id="company-cta" />
      <ScrollMotion />
    </>
  );
}
