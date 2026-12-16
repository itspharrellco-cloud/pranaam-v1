import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/ButtonLink";
import { home } from "@/content/copy";

type HeroItem = (typeof home.hero)[number];

function PhotoTile({ item, className }: { item: HeroItem; className: string }) {
  return (
    <Link href={item.href} className={`tile theme-dark flex flex-col justify-end p-6 sm:p-7 ${className}`}>
      <div className="tile__media">
        <Photo name={item.image} decorative rounded={false} sizes="(min-width: 1024px) 66vw, 100vw" className="h-full w-full" />
      </div>
      <h3 className="display t-card flex items-center gap-4">
        {item.title}
        <Arrow className="btn__arrow h-7 w-7" />
      </h3>
      <p className="mt-3 max-w-[44ch] text-white/85">{item.line}</p>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Includes">
        {item.tags.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>
    </Link>
  );
}

/** Bento: the two halves of the business as photo tiles, plus local delivery and uptime. */
export function WhatWeDo() {
  const [move, dock] = home.hero;
  const { what, local, uptime } = home;
  return (
    <section className="section-y" aria-labelledby="what-title">
      <div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="label">{what.label}</p>
            <h2 id="what-title" className="display t-section mt-4">
              {what.title}
            </h2>
          </div>
          <Link href="/services" className="link-accent">
            {what.more}
            <Arrow className="btn__arrow" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <PhotoTile item={move} className="min-h-[clamp(340px,32vw,440px)] md:col-span-2" />

          <Link
            href={local.href}
            className="theme-accent group flex min-h-[300px] flex-col justify-between gap-6 rounded-card p-7 no-underline"
          >
            <p className="label">{local.label}</p>
            <div>
              <p className="display text-[clamp(2.5rem,2rem+1.5vw,3.25rem)]">{local.value}</p>
              <p className="mt-3 text-[1.0625rem]">{local.text}</p>
              <Arrow className="btn__arrow mt-5 h-6 w-6 group-hover:translate-x-1.5" />
            </div>
          </Link>

          <div className="theme-dark flex min-h-[300px] flex-col justify-between gap-6 rounded-card p-7">
            <p className="label">{uptime.label}</p>
            <div>
              <h3 className="display text-[clamp(1.75rem,1.5rem+0.8vw,2.125rem)]">{uptime.title}</h3>
              <p className="mt-3 text-fg-muted">{uptime.text}</p>
            </div>
          </div>

          <PhotoTile item={dock} className="min-h-[clamp(300px,26vw,360px)] md:col-span-2" />
        </div>
      </div>
    </section>
  );
}
