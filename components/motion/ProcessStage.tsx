"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MQ, useGSAP } from "@/lib/gsap";

/**
 * Desktop with motion allowed: pins the section for three steps.
 * The rail shows progress, images wipe up with clip-path, copy swaps, and a
 * full-width accent bar fills along the bottom. Otherwise (no JS, reduced
 * motion) the steps stay a readable list.
 */
export function ProcessStage({ children, count }: { children: ReactNode; count: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(`${MQ.desktop} and ${MQ.motionOK}`, () => {
        root.classList.add("is-staged");
        const copies = gsap.utils.toArray<HTMLElement>("[data-step-copy]", root);
        const medias = gsap.utils.toArray<HTMLElement>("[data-step-media]", root);
        const nums = gsap.utils.toArray<HTMLElement>("[data-rail-num]", root);
        const railFill = root.querySelector<HTMLElement>("[data-rail-fill]");
        const barFill = root.querySelector<HTMLElement>("[data-bar-fill]");

        medias.forEach((m, i) => gsap.set(m, { zIndex: i + 1 }));
        gsap.set(copies.slice(1), { autoAlpha: 0, y: 48 });
        gsap.set(medias.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });

        let active = -1;
        const setActive = (i: number) => {
          if (i === active) return;
          active = i;
          nums.forEach((n, k) => (n.dataset.active = String(k === i)));
        };
        setActive(0);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (count - 0.4))}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            onUpdate: (self) => setActive(Math.min(count - 1, Math.floor(self.progress * count * 0.999))),
          },
        });

        for (let i = 1; i < count; i++) {
          const at = i - 0.6;
          const img = medias[i].querySelector("img");
          tl.to(copies[i - 1], { autoAlpha: 0, y: -48, duration: 0.35, ease: "power2.in" }, at)
            .to(medias[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power3.inOut" }, at)
            .to(copies[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, at + 0.35);
          if (img) tl.fromTo(img, { scale: 1.08 }, { scale: 1, duration: 0.8, ease: "power3.out" }, at);
        }
        tl.to({}, { duration: 0.4 }); // hold the last step briefly

        const total = tl.duration();
        if (barFill) tl.fromTo(barFill, { scaleX: 0 }, { scaleX: 1, duration: total }, 0);
        if (railFill) tl.fromTo(railFill, { scaleY: 1 / count }, { scaleY: 1, duration: total }, 0);

        return () => {
          root.classList.remove("is-staged");
        };
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [count] },
  );

  return (
    <div ref={ref} className="process relative hidden md:block">
      {children}
    </div>
  );
}
