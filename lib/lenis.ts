"use client";

import type Lenis from "lenis";

/** The single Lenis instance (null when reduced motion is on). */
let instance: Lenis | null = null;

export const lenisStore = {
  get: () => instance,
  set: (l: Lenis | null) => {
    instance = l;
  },
};

/**
 * Scroll to an element. By default its scroll-margin-top (fixed nav offset)
 * decides where it lands; pass `offset` (px from the top) to override.
 */
export function scrollToElement(el: HTMLElement, immediate = false, offset?: number) {
  const lenis = instance;
  if (lenis) {
    lenis.scrollTo(el, { immediate, force: true, ...(offset !== undefined ? { offset: -offset } : {}) });
  } else if (offset !== undefined) {
    const y = el.getBoundingClientRect().top + window.scrollY - offset;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: immediate || !smooth ? "auto" : "smooth" });
  } else {
    el.scrollIntoView({ behavior: immediate ? "auto" : "smooth", block: "start" });
  }
}

export function stopScroll() {
  instance?.stop();
}
export function startScroll() {
  instance?.start();
}
