"use client";

import { useEffect, useRef, type ElementType } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#";
const DURATION = 400;

type Props = { text: string; as?: ElementType; className?: string; id?: string };

/**
 * Mono label whose characters resolve left to right over 400ms, once, when it
 * enters the viewport. The font is monospaced and the length never changes,
 * so the width is reserved. Screen readers get the final text only.
 */
export function ScrambleLabel({ text, as: Tag = "p", className = "", id }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / DURATION);
        const done = Math.floor(p * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const c = text[i];
          out += i < done || c === " " || c === "/" ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
  }, [text]);

  return (
    <Tag id={id} className={`label ${className}`}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="whitespace-pre">
        {text}
      </span>
    </Tag>
  );
}
