"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { ButtonLink } from "@/components/ui/ButtonLink";
import { Roll } from "@/components/ui/Roll";
import { images } from "@/content/images";
import { CTA_HREF, CTA_LABEL, nav, site } from "@/content/site";
import { startScroll, stopScroll } from "@/lib/lenis";

const SCROLLED_AT = 8;

export function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Lift the bar with a shadow once the page scrolls under it.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > SCROLLED_AT);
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
    <>
      <div className="topbar">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2">
          <p className="opacity-75">
            {site.facility.area}, {site.city}, {site.region} · Since {site.founded}
          </p>
          <p className="hidden gap-5 sm:flex">
            <a href={site.phone.href} data-cta="topbar-phone">
              Call {site.phone.display}
            </a>
            <a href={site.whatsapp.href} target="_blank" rel="noopener noreferrer">
              WhatsApp {site.whatsapp.display}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>

      <header className="nav" data-scrolled={scrolled ? "true" : "false"}>
        <div className="wrap nav__bar">
          <Link href="/" className="nav__logo" aria-label={`${site.name}, home`}>
            <Image src={images.logo.src} alt={images.logo.alt} sizes="160px" preload style={{ width: "auto" }} />
          </Link>

          <nav aria-label="Main" className="ml-auto hidden items-center gap-2 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="nav__link"
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                <Roll text={item.label} />
              </Link>
            ))}
          </nav>
          <div className="hidden lg:block">
            <ButtonLink href={CTA_HREF} size="sm" cta="nav">
              {CTA_LABEL}
            </ButtonLink>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="btn btn--outline btn--sm ml-auto lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Roll text="Menu" />
          </button>
        </div>

        {open && (
          <div
            id="mobile-menu"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="theme-dark fixed inset-0 z-[60] flex flex-col overflow-y-auto"
          >
            <div className="wrap flex h-[var(--nav-h)] items-center justify-between">
              <span className="label label--plain">Menu</span>
              <button type="button" className="sq sq--outline" onClick={() => close()}>
                <span className="sr-only">Close menu</span>
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
                  <path d="M2 2l14 14M16 2L2 16" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>
            </div>
            <nav aria-label="Mobile" className="wrap mt-6 flex flex-col">
              {nav.map((item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{ "--i": i } as CSSProperties}
                  onClick={() => close(false)}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="menu-item display flex items-baseline gap-4 border-b border-line-dark py-5 text-[clamp(2rem,9vw,3.5rem)] text-paper aria-[current=page]:text-purple-tint"
                >
                  <span className="mono text-xs text-muted-dark">0{i + 1}</span>
                  {item.label}
                </Link>
              ))}
            </nav>
            <div
              className="menu-item wrap mt-auto flex flex-col gap-6 pt-10 pb-[max(32px,env(safe-area-inset-bottom))]"
              style={{ "--i": nav.length } as CSSProperties}
            >
              <ButtonLink href={CTA_HREF} size="lg" cta="mobile-menu">
                {CTA_LABEL}
              </ButtonLink>
              <a href={site.phone.href} className="link w-fit text-muted-dark">
                Call {site.phone.display}
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
