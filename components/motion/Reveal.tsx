"use client";

import { useRef, type ReactNode } from "react";
import { gsap, inViewport, isInitialLoad, MQ, useGSAP } from "@/lib/gsap"; // registers the "brand" ease

/**
 * Opens an image from its centre (clip-path inset) while the photo settles
 * from 1.2 to 1, once, as it enters.
 * The hidden start state is set here, from JS, and only when motion is allowed.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        // Not rendered at this breakpoint, or already on screen at first paint:
        // leave it visible, so nothing flashes away.
        if (!el.getClientRects().length) return;
        if (isInitialLoad() && inViewport(el)) return;
        const img = el.querySelector("img");
        gsap.set(el, { clipPath: "inset(14% 14% 14% 14%)" });
        if (img) gsap.set(img, { scale: 1.2 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" } });
        tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "brand", clearProps: "clipPath" });
        if (img) tl.to(img, { scale: 1, duration: 1.4, ease: "power3.out", clearProps: "transform" }, 0);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
