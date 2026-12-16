"use client";

import { useEffect, useRef } from "react";
import { MQ } from "@/lib/gsap";

const GAP = 22;
const RADIUS = 150;

/**
 * One canvas over the footer's CSS dot grid. Dots near the cursor brighten.
 * Pointer (mouse) devices with motion allowed only.
 */
export function FooterDots() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const footer = canvas?.parentElement;
    if (!canvas || !footer) return;
    if (!window.matchMedia(`${MQ.fine} and ${MQ.motionOK}`).matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let x = -9999;
    let y = -9999;
    let strength = 0; // fades in/out on enter/leave
    let target = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = footer.clientWidth;
      h = footer.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    const draw = () => {
      raf = 0;
      strength += (target - strength) * 0.18;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (strength > 0.01) {
        const x0 = Math.max(GAP, Math.floor((x - RADIUS) / GAP) * GAP);
        const y0 = Math.max(GAP, Math.floor((y - RADIUS) / GAP) * GAP);
        for (let gx = x0; gx <= x + RADIUS; gx += GAP) {
          for (let gy = y0; gy <= y + RADIUS; gy += GAP) {
            const d = Math.hypot(gx - x, gy - y);
            if (d > RADIUS) continue;
            const k = (1 - d / RADIUS) ** 2 * strength;
            ctx.fillStyle = `rgba(234, 231, 29, ${0.85 * k})`;
            const r = 1 + 1.2 * k;
            ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
          }
        }
      }
      if (Math.abs(target - strength) > 0.01) raf = requestAnimationFrame(draw);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = footer.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      target = 1;
      schedule();
    };
    const onLeave = () => {
      target = 0;
      schedule();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(footer);
    footer.addEventListener("pointermove", onMove);
    footer.addEventListener("pointerleave", onLeave);
    return () => {
      ro.disconnect();
      footer.removeEventListener("pointermove", onMove);
      footer.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />;
}
