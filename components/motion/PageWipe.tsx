"use client";

import { usePathname } from "next/navigation";
import { useRef } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * After a client-side page change, an --ink panel wipes off the new page
 * (450ms). It starts only once the new route has rendered and never
 * intercepts clicks, so it can never block navigation.
 */
export function PageWipe() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(pathname);

  useGSAP(
    () => {
      if (last.current === pathname) return;
      last.current = pathname;
      if (window.matchMedia(MQ.reduce).matches || !ref.current) return;
      gsap.fromTo(
        ref.current,
        { scaleY: 1, transformOrigin: "50% 100%" },
        { scaleY: 0, duration: 0.45, ease: "power4.inOut", overwrite: true },
      );
    },
    { dependencies: [pathname] },
  );

  return <div ref={ref} className="page-wipe" aria-hidden="true" />;
}
