"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToElement } from "@/lib/lenis";

type Item = { id: string; label: string };

/**
 * Sticky under the nav on desktop, horizontally scrollable on mobile.
 * The section in view is marked with aria-current.
 */
export function JumpLinks({ items }: { items: Item[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = items.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        // The topmost section that is meaningfully on screen wins.
        const hit = sections.find((s) => (visible.get(s.id) ?? 0) > 0);
        setCurrent(hit?.id ?? null);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0, 0.01] },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [items]);

  // Keep the current link in view on the scrollable mobile bar.
  useEffect(() => {
    if (!current) return;
    const link = listRef.current?.querySelector<HTMLElement>(`a[href="#${current}"]`);
    link?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [current]);

  return (
    <nav aria-label="On this page" className="jump theme-light relative z-40 border-y border-line md:sticky md:top-[calc(var(--nav-top)+var(--nav-h)+8px)]">
      <ul ref={listRef} className="wrap flex gap-1 overflow-x-auto [scrollbar-width:none] md:gap-2">
        {items.map((it) => {
          const active = current === it.id;
          return (
            <li key={it.id} className="flex-none">
              <a
                href={`#${it.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(e) => {
                  const el = document.getElementById(it.id);
                  if (!el) return;
                  e.preventDefault();
                  history.replaceState(null, "", `#${it.id}`);
                  scrollToElement(el);
                }}
                className="label label--plain relative flex min-h-[52px] items-center gap-2.5 px-3 text-muted transition-colors duration-200 hover:text-ink aria-[current=location]:text-ink"
              >
                <span className={`block size-1.5 transition-colors duration-200 ${active ? "bg-purple" : "bg-line"}`} aria-hidden="true" />
                {it.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
