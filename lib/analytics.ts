/**
 * Pushes events to window.dataLayer (Google Tag Manager compatible).
 * Never pass personal data (names, emails, phone numbers, free text).
 */
type EventName = "consult_submit" | "cta_click" | "phone_click" | "whatsapp_click";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: EventName, params: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
