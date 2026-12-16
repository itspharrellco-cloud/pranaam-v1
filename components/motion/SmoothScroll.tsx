"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, MQ, ScrollTrigger } from "@/lib/gsap";
import { lenisStore, scrollToElement } from "@/lib/lenis";

function targetFromHash(hash: string) {
  if (!hash || hash === "#") return null;
  try {
    return document.getElementById(decodeURIComponent(hash.slice(1)));
  } catch {
    return null;
  }
}

/**
 * Lenis smooth scrolling driven by the GSAP ticker, plus anchor handling:
 * - same-page hash links scroll smoothly and land below the fixed nav
 *   (offset comes from each target's scroll-margin-top)
 * - cross-page hash links (e.g. /services#consult) are re-aligned after the
 *   new page renders and ScrollTrigger has measured it
 * Reduced motion: no Lenis, native scrolling only.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    const reduce = window.matchMedia(MQ.reduce);
    let lenis: Lenis | null = null;
    const raf = (time: number) => lenis?.raf(time * 1000);

    const start = () => {
      lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, autoRaf: false, stopInertiaOnNavigate: true });
      lenisStore.set(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    };
    const stop = () => {
      gsap.ticker.remove(raf);
      lenis?.destroy();
      lenis = null;
      lenisStore.set(null);
    };
    const onReduceChange = () => (reduce.matches ? stop() : start());

    if (!reduce.matches) start();
    reduce.addEventListener("change", onReduceChange);

    // Mark hydration as done (components use this to skip entrance on first paint).
    const readyTimer = window.setTimeout(() => {
      document.documentElement.dataset.ready = "true";
    }, 0);

    // Re-measure once web fonts have loaded, then re-align any hash target.
    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
      const el = targetFromHash(window.location.hash);
      if (el && window.scrollY < 10) scrollToElement(el, true);
    });

    // Same-page hash links: smooth scroll with Lenis, keep the URL in step.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash) return;
      const el = targetFromHash(url.hash);
      if (!el) return;
      e.preventDefault();
      history.pushState(history.state, "", url.hash);
      scrollToElement(el);
      // Move focus for keyboard and screen reader users without a second jump.
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    };
    // Capture phase so this runs before next/link's own handler.
    document.addEventListener("click", onClick, true);

    return () => {
      window.clearTimeout(readyTimer);
      reduce.removeEventListener("change", onReduceChange);
      document.removeEventListener("click", onClick, true);
      stop();
    };
  }, []);

  // After a client-side page change: re-measure triggers and land on the hash target.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        const el = targetFromHash(window.location.hash);
        if (el) scrollToElement(el, true);
        else lenisStore.get()?.scrollTo(0, { immediate: true, force: true });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  return null;
}
