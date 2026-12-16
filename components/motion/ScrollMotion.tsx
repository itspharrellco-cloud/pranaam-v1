"use client";

import { gsap, inViewport, isInitialLoad, MQ, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Page-wide scroll motion. Render it once at the end of each page (not in the
 * layout): its setup then runs only after that page's own markup has hydrated,
 * so it never edits server HTML that React has yet to check.
 * - display headings rise line by line from behind a mask
 * - section labels fade up just before them
 * - numbers marked [data-count] count up once
 * - the How it works line fills as the section scrolls by
 * - the home hero photo drifts slightly as the hero leaves
 *
 * Everything is in the server HTML in its final state. Start states are set
 * here, only when motion is allowed, and never for what is already on screen
 * at first paint, so nothing flashes away and back.
 */
export function ScrollMotion() {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motionOK, () => {
        const restore: (() => void)[] = [];
        const initial = isInitialLoad();
        const skip = (el: Element) => !el.getClientRects().length || (initial && inViewport(el));

        // Headings: split into masked lines only when they enter, then put the DOM back.
        document.querySelectorAll<HTMLElement>("main :is(h1, h2).display").forEach((el) => {
          if (skip(el)) return;
          gsap.set(el, { opacity: 0 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => {
              const split = SplitText.create(el, { type: "lines", mask: "lines" });
              gsap.set(el, { opacity: 1 });
              gsap.from(split.lines, {
                yPercent: 110,
                duration: 1.1,
                ease: "power4.out",
                stagger: 0.08,
                onComplete: () => split.revert(),
              });
            },
          });
        });

        // Labels above headings
        document.querySelectorAll<HTMLElement>("main .label").forEach((el) => {
          if (skip(el) || el.closest(".tabs__panel, .tile, [role=dialog]")) return;
          gsap.from(el, {
            opacity: 0,
            y: 12,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        // Count-ups, e.g. 20,000
        document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          if (skip(el)) return;
          const final = el.textContent ?? "";
          const target = Number(final.replace(/,/g, ""));
          if (!Number.isFinite(target)) return;
          const fmt = new Intl.NumberFormat("en-CA");
          const n = { v: 0 };
          el.textContent = fmt.format(0);
          gsap.to(n, {
            v: target,
            duration: 1.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
            onUpdate: () => {
              el.textContent = fmt.format(Math.round(n.v));
            },
            onComplete: () => {
              el.textContent = final;
            },
          });
          restore.push(() => {
            el.textContent = final;
          });
        });

        // Home hero photo: grows and drifts down a touch while the hero scrolls away
        const hero = document.querySelector<HTMLElement>(".hero");
        const heroImg = hero?.querySelector<HTMLElement>(".hero__media");
        if (hero && heroImg) {
          gsap.fromTo(
            heroImg,
            { scale: 1, yPercent: 0 },
            {
              scale: 1.12,
              yPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            },
          );
        }

        return () => restore.forEach((fn) => fn());
      });

      // How it works line (side-by-side layout only)
      mm.add(`${MQ.motionOK} and ${MQ.desktop}`, () => {
        const restore: (() => void)[] = [];
        document.querySelectorAll<HTMLElement>("[data-process]").forEach((wrap) => {
          const fill = wrap.querySelector<HTMLElement>(".process-track");
          const steps = Array.from(wrap.querySelectorAll<HTMLElement>("[data-step]"));
          if (!fill || !steps.length) return;
          wrap.dataset.live = "true";
          const update = (p: number) => {
            fill.style.setProperty("--p", p.toFixed(4));
            steps.forEach((s, i) => (s.dataset.on = String(p > 0 && p >= i / steps.length)));
          };
          update(0);
          const st = ScrollTrigger.create({
            trigger: wrap,
            start: "top 75%",
            end: "bottom 55%",
            scrub: true,
            onUpdate: (self) => update(self.progress),
          });
          update(st.progress);
          restore.push(() => {
            delete wrap.dataset.live;
            fill.style.removeProperty("--p");
            steps.forEach((s) => delete s.dataset.on);
          });
        });
        return () => restore.forEach((fn) => fn());
      });

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { dependencies: [] },
  );

  return null;
}
