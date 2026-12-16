"use client";

import { useRef, type ReactNode } from "react";
import { gsap, inViewport, isInitialLoad, MQ, useGSAP } from "@/lib/gsap";

const START: Record<string, string> = {
  br: "inset(100% 0% 0% 100%)",
  bl: "inset(100% 100% 0% 0%)",
  tr: "inset(0% 0% 100% 100%)",
  tl: "inset(0% 100% 100% 0%)",
};

/**
 * Wipes an image in from its chamfered corner with a 1.08 -> 1 scale, once.
 * The hidden start state is set here, from JS, and only when motion is allowed.
 */
export function Reveal({ children, from = "br", className = "" }: { children: ReactNode; from?: string; className?: string }) {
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
        gsap.set(el, { clipPath: START[from] ?? START.br });
        if (img) gsap.set(img, { scale: 1.08 });
        const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" } });
        tl.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power4.out" });
        if (img) tl.to(img, { scale: 1, duration: 1.1, ease: "power3.out" }, 0);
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
