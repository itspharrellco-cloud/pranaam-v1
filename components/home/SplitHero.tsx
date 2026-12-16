import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { Arrow } from "@/components/ui/ButtonLink";
import { home } from "@/content/copy";

/** Two linked panels. Hover/focus behaviour is pure CSS (see .hero-panel in globals.css). */
export function SplitHero() {
  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title" className="sr-only">
        {home.h1}
      </h1>
      <div className="hero-split">
        {home.hero.map((p, i) => (
          <Link key={p.href} href={p.href} className={`hero-panel theme-${p.theme}`} aria-label={`${p.title}: ${p.line}`}>
            <Photo
              name={p.image}
              decorative
              reveal={false}
              preload={i === 0}
              eager={i > 0}
              sizes="(min-width: 768px) 56vw, 100vw"
              cut={i === 0 ? "br" : "bl"}
              cutSize={40}
              className="hero-panel__media"
            />
            <div className="hero-panel__body">
              <div className="hero-panel__title">
                <h2 className="display t-hero">{p.title}</h2>
                <span className="sq" aria-hidden="true">
                  <Arrow />
                </span>
              </div>
              <p className="hero-panel__line t-lead">{p.line}</p>
              <ul className="hero-panel__tags">
                {p.tags.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
