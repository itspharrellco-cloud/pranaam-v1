"use client";

import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/** Oversized company name (typography, not the logo) rising from behind the bottom edge. */
export function FooterWordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        gsap.fromTo(
          "[data-wordmark]",
          { yPercent: 100 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom bottom", scrub: 0.5 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className="relative mt-10 overflow-hidden" aria-hidden="true">
      <p data-wordmark className="display whitespace-nowrap px-[var(--gutter)] pb-[0.14em] text-[10.4vw] leading-[0.86] text-paper">
        {text}
      </p>
    </div>
  );
}
