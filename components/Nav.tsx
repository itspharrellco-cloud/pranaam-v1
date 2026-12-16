"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { ButtonLink } from "@/components/ui/ButtonLink";
import { images } from "@/content/images";
import { CTA_HREF, CTA_LABEL, nav, site } from "@/content/site";
import { startScroll, stopScroll } from "@/lib/lenis";

const COMPACT_AT = 80;

export function Nav() {
  const pathname = usePathname();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Narrow the bar after 80px of scroll; widen again at the top.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setCompact(window.scrollY > COMPACT_AT);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Close the menu when the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  // Menu open: lock scroll, trap focus, Escape closes.
  useEffect(() => {
    if (!open) return;
    stopScroll();
    document.documentElement.style.overflow = "hidden";
    const menu = menuRef.current;
    const focusables = () =>
      Array.from(menu?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []).filter(
        (el) => el.offsetParent !== null,
      );
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      startScroll();
    };
  }, [open, close]);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="nav" data-compact={compact ? "true" : "false"}>
      <div className="nav__bar">
        <Link href="/" className="nav__logo" aria-label={`${site.name}, home`}>
          <Image
            src={images.logo.src}
            alt={images.logo.alt}
            className="nav__logo-full"
            sizes="160px"
            preload
            style={{ width: "auto" }}
          />
          <Image src={images.logoMark.src} alt="" className="nav__logo-mark" sizes="44px" style={{ width: 44 }} />
        </Link>

        <nav aria-label="Main" className="ml-auto hidden items-center lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav__link"
              aria-current={isCurrent(item.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="theme-light hidden bg-transparent lg:block">
          <ButtonLink href={CTA_HREF} size="sm" cta="nav">
            {CTA_LABEL}
          </ButtonLink>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="sq ml-auto lg:hidden"
          style={{ background: "var(--ink)", color: "var(--paper)" }}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Menu</span>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path d="M2 6h16M2 14h16" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="theme-dark dots pointer-events-auto fixed inset-0 z-[60] flex flex-col overflow-y-auto"
        >
          <div className="flex items-center justify-between px-[var(--gutter)] pt-[calc(var(--nav-top)+14px)]">
            <span className="label">Menu</span>
            <button type="button" className="sq" onClick={() => close()}>
              <span className="sr-only">Close menu</span>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                <path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-10 flex flex-col px-[var(--gutter)]">
            {nav.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => close(false)}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                className="display flex items-baseline gap-4 border-b border-line-dark py-5 text-[clamp(2.5rem,10vw,4rem)] text-paper aria-[current=page]:text-yellow"
              >
                <span className="mono text-xs text-muted-dark">0{i + 1}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-6 px-[var(--gutter)] pt-10 pb-[max(32px,env(safe-area-inset-bottom))]">
            <ButtonLink href={CTA_HREF} cta="mobile-menu">
              {CTA_LABEL}
            </ButtonLink>
            <a href={site.phone.href} className="link w-fit text-muted-dark">
              Call {site.phone.display}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
