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

/** Scroll to an element, respecting its scroll-margin-top (fixed nav offset). */
export function scrollToElement(el: HTMLElement, immediate = false) {
  const lenis = instance;
  if (lenis) {
    lenis.scrollTo(el, { immediate, force: true });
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
