"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, type FormEvent } from "react";
import { Arrow } from "@/components/ui/ButtonLink";
import { Roll } from "@/components/ui/Roll";
import { home } from "@/content/copy";
import { CTA_HREF, serviceOptions } from "@/content/site";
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

  const q = home.quickStart;
  return (
    <form
      action="/services"
      method="get"
      onSubmit={onSubmit}
      aria-labelledby={`${id}-t`}
      className="theme-light flex w-full flex-col gap-4 rounded-card p-6 sm:p-7 lg:max-w-[420px]"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-line pb-4">
        <h2 id={`${id}-t`} className="text-xl font-bold">
          {q.title}
        </h2>
        <span className="label label--plain">{q.step}</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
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
      <button type="submit" className="btn btn--lg mt-1 w-full">
        <Roll text={q.submit} />
        <Arrow className="btn__arrow" />
      </button>
      <p className="text-sm text-fg-muted">{q.next}</p>
    </form>
  );
}
