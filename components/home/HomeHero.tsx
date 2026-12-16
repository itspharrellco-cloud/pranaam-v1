import Image from "next/image";
import { QuickStart } from "@/components/home/QuickStart";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { home } from "@/content/copy";
import { images } from "@/content/images";
import { CTA_HREF, CTA_LABEL } from "@/content/site";

/** Full-bleed road photo, the headline on the left, the quick-start form on the right. */
export function HomeHero() {
  const img = images.heroRoad;
  return (
    <section className="hero theme-dark" aria-labelledby="home-title">
      <Image
        src={img.src}
        alt=""
        fill
        preload
        sizes="100vw"
        className="photo hero__media object-cover"
        style={{ objectPosition: img.position ?? "70% 45%" }}
      />
      <div className="hero__shade" aria-hidden="true" />
      <div className="wrap flex flex-col gap-12 py-[clamp(56px,9vw,128px)] lg:flex-row lg:items-end lg:justify-between">
        <div className="flex max-w-[760px] flex-col gap-6 lg:flex-1">
          <p className="label">{home.heroLabel}</p>
          <h1 id="home-title" className="display t-hero">
            {home.h1}
          </h1>
          <p className="t-lead max-w-[36ch] text-white/85">{home.statement}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <ButtonLink href={CTA_HREF} size="lg" cta="hero">
              {CTA_LABEL}
            </ButtonLink>
            <ButtonLink href="/services" size="lg" variant="outline" cta="hero-services">
              Our services
            </ButtonLink>
          </div>
        </div>
        <QuickStart />
      </div>
    </section>
  );
}
