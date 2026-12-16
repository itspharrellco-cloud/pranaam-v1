"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const EASE = "power4.out"; // close to cubic-bezier(0.22, 1, 0.36, 1)
gsap.defaults({ ease: EASE });

export const MQ = {
  desktop: "(min-width: 768px)",
  reduce: "(prefers-reduced-motion: reduce)",
  motionOK: "(prefers-reduced-motion: no-preference)",
  fine: "(hover: hover) and (pointer: fine)",
};

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}

/**
 * True while the first page load is still hydrating. Components that mount
 * during this window and are already on screen skip their entrance, so the
 * server-rendered content never flashes away and back.
 */
export function isInitialLoad() {
  return typeof document !== "undefined" && document.documentElement.dataset.ready !== "true";
}

export function inViewport(el: Element) {
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

export { gsap, ScrollTrigger, useGSAP };
