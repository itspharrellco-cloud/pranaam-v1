"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Photo } from "@/components/ui/Photo";
import { Arrow, ButtonLink } from "@/components/ui/ButtonLink";
import { home } from "@/content/copy";
import { CTA_HREF, CTA_LABEL } from "@/content/site";

/**
 * WAI-ARIA tabs with automatic activation and arrow-key movement.
 * Without JS the tab bar is hidden and all four panels are listed (see .tabs__* in globals.css).
 */
export function ServiceTabs() {
  const { items, title, label, more, details } = home.services;
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const ink = useRef<HTMLSpanElement>(null);
  const id = useId();

  // Slide the indicator under the selected tab; re-measure when the row resizes (fonts, viewport).
  useLayoutEffect(() => {
    const tab = tabs.current[active];
    const bar = ink.current;
    const list = tab?.parentElement;
    if (!tab || !bar || !list) return;
    const place = () => {
      bar.style.setProperty("--x", `${tab.offsetLeft}px`);
      bar.style.setProperty("--w", `${tab.offsetWidth}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  function onKeyDown(e: KeyboardEvent) {
    const last = items.length - 1;
    const next =
      e.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="section-y" aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="label">{label}</p>
            <h2 id={`${id}-title`} className="display t-section mt-4">
              {title}
            </h2>
          </div>
          <Link href="/services" className="link-accent">
            <span className="ul">{more}</span>
            <Arrow className="btn__arrow" />
          </Link>
        </div>

        <div
          role="tablist"
          aria-label={label}
          className="tabs__list mb-10 gap-x-9 overflow-x-auto border-b border-line"
          onKeyDown={onKeyDown}
        >
          {items.map((it, i) => (
            <button
              key={it.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              className="tabs__tab"
              onClick={() => setActive(i)}
            >
              {it.title}
            </button>
          ))}
          <span ref={ink} className="tabs__ink" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-16">
          {items.map((it, i) => (
            <div
              key={it.title}
              role="tabpanel"
              id={`${id}-panel-${i}`}
              aria-labelledby={`${id}-tab-${i}`}
              data-active={i === active}
              className="tabs__panel items-center gap-8 md:grid-cols-2 md:gap-[clamp(28px,4vw,64px)]"
            >
              <Photo name={it.image} reveal={false} sizes="(min-width: 768px) 46vw, 100vw" className="tabs__media aspect-[16/10]" />
              <div className="tabs__body flex flex-col items-start gap-5">
                <p className="label label--plain">
                  {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </p>
                <h3 className="display t-card">{it.title}</h3>
                <p className="t-lead text-fg-muted">{it.text}</p>
                <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <ButtonLink href={CTA_HREF} cta="home-services">
                    {CTA_LABEL}
                  </ButtonLink>
                  <Link href={it.href} className="link-accent">
                    <span className="ul">{details}</span>
                    <span className="sr-only">: {it.title}</span>
                    <Arrow className="btn__arrow" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
