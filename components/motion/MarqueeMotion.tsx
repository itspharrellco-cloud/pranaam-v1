"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, MQ, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Moves the two bands in opposite directions. Speed rises a little with
 * scroll velocity. Pauses on hover, on focus, and with the pause button
 * (WCAG 2.2.2). Reduced motion: nothing moves and no button is shown.
 */
export function MarqueeMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [motionOK, setMotionOK] = useState(false);
  const hold = useRef({ hover: false, focus: false, user: false });

  useEffect(() => {
    hold.current.user = userPaused;
  }, [userPaused]);

  useEffect(() => {
    const mq = window.matchMedia(MQ.motionOK);
    const update = () => setMotionOK(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        const tracks = gsap.utils.toArray<HTMLElement>("[data-track]", root);
        const tweens = tracks.map((t, i) =>
          i % 2 === 0
            ? gsap.fromTo(t, { xPercent: 0 }, { xPercent: -50, duration: 48, ease: "none", repeat: -1 })
            : gsap.fromTo(t, { xPercent: -50 }, { xPercent: 0, duration: 48, ease: "none", repeat: -1 }),
        );
        let speed = 1;
        let boost = 0;
        const st = ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            boost = Math.max(boost, Math.min(Math.abs(self.getVelocity()) / 900, 2.5));
          },
        });
        const tick = () => {
          const h = hold.current;
          const target = h.hover || h.focus || h.user ? 0 : 1 + boost;
          speed += (target - speed) * 0.08;
          boost *= 0.94;
          tweens.forEach((tw) => tw.timeScale(speed));
        };
        gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          st.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => e.pointerType === "mouse" && (hold.current.hover = true)}
      onPointerLeave={() => (hold.current.hover = false)}
      onFocus={() => (hold.current.focus = true)}
      onBlur={() => (hold.current.focus = false)}
    >
      {children}
      {motionOK && (
        <div className="wrap relative z-10 mt-[clamp(40px,5vw,72px)] flex justify-end">
          <button
            type="button"
            className="sq sq--outline hover:bg-ink hover:text-paper"
            aria-pressed={userPaused}
            onClick={() => setUserPaused((v) => !v)}
          >
            <span className="sr-only">{userPaused ? "Play the moving service list" : "Pause the moving service list"}</span>
            {userPaused ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M2 1l11 6-11 6z" fill="currentColor" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" fill="currentColor" />
              </svg>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
