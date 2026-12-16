"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, type FormEvent } from "react";
import { Arrow } from "@/components/ui/ButtonLink";
import { CTA_HREF, CTA_LABEL, serviceOptions } from "@/content/site";
import { track } from "@/lib/analytics";

export const QUICKSTART_KEY = "pranaam:quickstart";

/**
 * Pickup, delivery and service, handed to the consult form through
 * sessionStorage (never the URL). Inputs have no `name`, so even the
 * no-JS fallback (plain GET to /services) carries no values in the URL.
 */
export function QuickStart() {
  const router = useRouter();
  const id = useId();
  const pickup = useRef<HTMLInputElement>(null);
  const delivery = useRef<HTMLInputElement>(null);
  const service = useRef<HTMLSelectElement>(null);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      sessionStorage.setItem(
        QUICKSTART_KEY,
        JSON.stringify({
          pickupCity: pickup.current?.value.trim() ?? "",
          deliveryCity: delivery.current?.value.trim() ?? "",
          service: service.current?.value ?? "",
        }),
      );
    } catch {
      /* storage blocked: the form simply opens empty */
    }
    track("cta_click", { cta_location: "quick-start", page: "/" });
    router.push(CTA_HREF);
  }

  return (
    <section className="theme-mist border-b border-line" aria-labelledby={`${id}-t`}>
      <div className="wrap py-8 md:py-10">
        <form action="/services" method="get" onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2 md:items-end md:gap-5 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <h2 id={`${id}-t`} className="label md:col-span-2 lg:col-span-4">
            Quick start
          </h2>
          <div className="field">
            <label htmlFor={`${id}-p`} className="field__label">
              Pickup city
            </label>
            <input ref={pickup} id={`${id}-p`} className="input" autoComplete="address-level2" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-d`} className="field__label">
              Delivery city
            </label>
            <input ref={delivery} id={`${id}-d`} className="input" autoComplete="off" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-s`} className="field__label">
              Service
            </label>
            <select ref={service} id={`${id}-s`} className="input" defaultValue="Not sure yet">
              {serviceOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn w-full md:w-auto">
            <span>{CTA_LABEL}</span>
            <Arrow className="btn__arrow" />
          </button>
        </form>
      </div>
    </section>
  );
}
