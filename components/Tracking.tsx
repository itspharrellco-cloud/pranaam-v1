"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export const LEAD_META_KEY = "pranaam:lead-meta";

/**
 * - Records landing page, referrer and utm_* values once per session.
 * - Pushes cta_click, phone_click and whatsapp_click to window.dataLayer
 *   through one delegated listener (no personal data).
 */
export function Tracking() {
  useEffect(() => {
    try {
      if (!sessionStorage.getItem(LEAD_META_KEY)) {
        const url = new URL(window.location.href);
        const utm: Record<string, string> = {};
        url.searchParams.forEach((v, k) => {
          if (k.startsWith("utm_")) utm[k] = v.slice(0, 200);
        });
        sessionStorage.setItem(
          LEAD_META_KEY,
          JSON.stringify({ landingPage: url.pathname + url.search, referrer: document.referrer, utm }),
        );
      }
    } catch {
      /* storage blocked: tracking context is optional */
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("phone_click", { location: window.location.pathname });
      else if (href.includes("wa.me/")) track("whatsapp_click", { location: window.location.pathname });
      const cta = a.getAttribute("data-cta");
      if (cta) track("cta_click", { cta_location: cta, page: window.location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
