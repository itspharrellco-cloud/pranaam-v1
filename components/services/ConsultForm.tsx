"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Roll } from "@/components/ui/Roll";
import { Arrow } from "@/components/ui/ButtonLink";
import { QUICKSTART_KEY } from "@/components/home/QuickStart";
import { LEAD_META_KEY } from "@/components/Tracking";
import { CTA_LABEL, roleOptions, serviceOptions, site } from "@/content/site";
import { consultSchema, fieldOrder, flattenErrors, type ConsultField } from "@/lib/consult-schema";
import { track } from "@/lib/analytics";
import { scrollToElement } from "@/lib/lenis";

type Values = {
  pickupCity: string;
  deliveryCity: string;
  service: string;
  readyDate: string;
  load: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  role: string;
  consent: boolean;
};

const empty: Values = {
  pickupCity: "",
  deliveryCity: "",
  service: "",
  readyDate: "",
  load: "",
  name: "",
  company: "",
  email: "",
  phone: "",
  role: "",
  consent: false,
};

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "failed"; reason: "server" | "network" | "config" | "rate" };

const failText: Record<Extract<Status, { kind: "failed" }>["reason"], string> = {
  server: "Your request was not sent because of a problem on our side.",
  network: "Your request was not sent. Check your connection and try again.",
  config: "Your request was not sent. Our form is not set up to deliver messages yet.",
  rate: "Your request was not sent because too many requests came from this connection. Wait a few minutes and try again.",
};

export function ConsultForm() {
  const uid = useId();
  const id = (f: string) => `${uid}-${f}`;
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Partial<Record<ConsultField, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const failRef = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  // Prefill from the home page quick start bar (sessionStorage, not the URL).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(QUICKSTART_KEY);
      if (!raw) return;
      sessionStorage.removeItem(QUICKSTART_KEY);
      const q = JSON.parse(raw) as Partial<Values>;
      const service = serviceOptions.includes(q.service as (typeof serviceOptions)[number]) ? q.service : "";
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time prefill from storage after hydration
      setValues((v) => ({
        ...v,
        pickupCity: String(q.pickupCity ?? "").slice(0, 120),
        deliveryCity: String(q.deliveryCity ?? "").slice(0, 120),
        service: service ?? "",
      }));
    } catch {
      /* ignore bad storage */
    }
  }, []);

  // Move focus to the result without a native scroll jump; Lenis glides there.
  useEffect(() => {
    if (status.kind === "sent" && sentRef.current) {
      sentRef.current.focus({ preventScroll: true });
      const section = document.getElementById("consult");
      if (section) scrollToElement(section);
    }
    if (status.kind === "failed" && failRef.current) {
      failRef.current.focus({ preventScroll: true });
      scrollToElement(failRef.current, false, 220);
    }
  }, [status]);

  function set<K extends keyof Values>(key: K, value: Values[K]) {
    const next = { ...values, [key]: value };
    setValues(next);
    // Once a field shows an error, re-check it as the visitor fixes it.
    if (errors[key as ConsultField]) {
      const r = consultSchema.safeParse(next);
      const fe = r.success ? {} : flattenErrors(r.error);
      setErrors((e) => ({ ...e, [key]: fe[key as ConsultField] }));
    }
  }

  function focusField(field: ConsultField | undefined) {
    const el = field ? document.getElementById(id(field)) : null;
    if (!el) return;
    el.focus({ preventScroll: true });
    scrollToElement(el, false, 200);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.kind === "sending") return;

    const parsed = consultSchema.safeParse(values);
    if (!parsed.success) {
      const fe = flattenErrors(parsed.error);
      setErrors(fe);
      focusField(fieldOrder.find((f) => fe[f]));
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });

    let meta: Record<string, unknown> = {};
    try {
      meta = JSON.parse(sessionStorage.getItem(LEAD_META_KEY) || "{}");
    } catch {
      /* optional */
    }

    try {
      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          website: honeypot.current?.value ?? "",
          meta: { ...meta, pageUrl: window.location.pathname, submittedAt: new Date().toISOString() },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Partial<Record<ConsultField, string>> };
      if (res.ok && data.ok === true) {
        setStatus({ kind: "sent" });
        track("consult_submit", { service: values.service, role: values.role });
        return;
      }
      if (data.error === "validation" && data.fields) {
        setStatus({ kind: "idle" });
        setErrors(data.fields);
        focusField(fieldOrder.find((f) => data.fields?.[f]));
        return;
      }
      setStatus({
        kind: "failed",
        reason: data.error === "not_configured" ? "config" : data.error === "rate_limited" ? "rate" : "server",
      });
    } catch {
      setStatus({ kind: "failed", reason: "network" });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="frame bg-paper p-8 md:p-12" role="status">
        <span className="frame__c" aria-hidden="true" />
        <span className="frame__c" aria-hidden="true" />
        <span className="frame__c" aria-hidden="true" />
        <span className="frame__c" aria-hidden="true" />
        <p className="label">Consult request</p>
        <h3 ref={sentRef} tabIndex={-1} className="display t-section mt-5 outline-none">
          Request sent
        </h3>
        <p className="t-lead mt-5 text-muted">Thanks. We will contact you about this load.</p>
        <p className="mt-8">
          Urgent load? Call{" "}
          <a href={site.phone.href} className="link font-medium">
            {site.phone.display}
          </a>
          .
        </p>
      </div>
    );
  }

  const err = (f: ConsultField) => errors[f];
  const a11y = (f: ConsultField, describedBy?: string) => ({
    id: id(f),
    name: f,
    "aria-invalid": err(f) ? (true as const) : undefined,
    "aria-describedby": [err(f) ? id(`${f}-err`) : "", describedBy ?? ""].filter(Boolean).join(" ") || undefined,
  });
  const sending = status.kind === "sending";

  return (
    <form
      ref={formRef}
      action="/api/consult"
      method="post"
      noValidate
      onSubmit={onSubmit}
      className="rounded-card bg-paper p-6 md:p-10"
      aria-labelledby="consult-title"
    >
      <p className="text-sm text-muted">All fields are required unless marked optional.</p>

      <fieldset className="mt-8">
        <legend className="label">The load</legend>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <Field label="Pickup city" htmlFor={id("pickupCity")} error={err("pickupCity")} errorId={id("pickupCity-err")}>
            <input className="input" type="text" autoComplete="off" required maxLength={120} value={values.pickupCity} onChange={(e) => set("pickupCity", e.target.value)} {...a11y("pickupCity")} />
          </Field>
          <Field label="Delivery city" htmlFor={id("deliveryCity")} error={err("deliveryCity")} errorId={id("deliveryCity-err")}>
            <input className="input" type="text" autoComplete="off" required maxLength={120} value={values.deliveryCity} onChange={(e) => set("deliveryCity", e.target.value)} {...a11y("deliveryCity")} />
          </Field>
          <Field label="Service" htmlFor={id("service")} error={err("service")} errorId={id("service-err")}>
            <select className="input" required value={values.service} onChange={(e) => set("service", e.target.value)} {...a11y("service")}>
              <option value="" disabled>
                Choose a service
              </option>
              {serviceOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Ready date" optional htmlFor={id("readyDate")} error={err("readyDate")} errorId={id("readyDate-err")}>
            <input className="input" type="date" value={values.readyDate} onChange={(e) => set("readyDate", e.target.value)} {...a11y("readyDate")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="What are you moving?" optional htmlFor={id("load")} error={err("load")} errorId={id("load-err")}>
              <textarea
                className="input"
                rows={4}
                maxLength={2000}
                placeholder="12 pallets of packaged goods, about 9,000 lb, every two weeks"
                value={values.load}
                onChange={(e) => set("load", e.target.value)}
                {...a11y("load")}
              />
            </Field>
          </div>
        </div>
      </fieldset>

      <fieldset className="mt-10 border-t border-line pt-8">
        <legend className="label float-left w-full">About you</legend>
        <div className="clear-both grid gap-6 pt-6 sm:grid-cols-2">
          <Field label="Name" htmlFor={id("name")} error={err("name")} errorId={id("name-err")}>
            <input className="input" type="text" autoComplete="name" required maxLength={100} value={values.name} onChange={(e) => set("name", e.target.value)} {...a11y("name")} />
          </Field>
          <Field label="Company" htmlFor={id("company")} error={err("company")} errorId={id("company-err")}>
            <input className="input" type="text" autoComplete="organization" required maxLength={120} value={values.company} onChange={(e) => set("company", e.target.value)} {...a11y("company")} />
          </Field>
          <Field label="Work email" htmlFor={id("email")} error={err("email")} errorId={id("email-err")}>
            <input className="input" type="email" autoComplete="email" inputMode="email" required maxLength={200} value={values.email} onChange={(e) => set("email", e.target.value)} {...a11y("email")} />
          </Field>
          <Field label="Phone" htmlFor={id("phone")} error={err("phone")} errorId={id("phone-err")}>
            <input className="input" type="tel" autoComplete="tel" inputMode="tel" required maxLength={40} value={values.phone} onChange={(e) => set("phone", e.target.value)} {...a11y("phone")} />
          </Field>
          <Field label="I am a" htmlFor={id("role")} error={err("role")} errorId={id("role-err")}>
            <select className="input" required value={values.role} onChange={(e) => set("role", e.target.value)} {...a11y("role")}>
              <option value="" disabled>
                Choose one
              </option>
              {roleOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </fieldset>

      {/* Honeypot: hidden from people, often filled by bots */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor={id("website")}>Leave this field empty</label>
        <input ref={honeypot} id={id("website")} name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="mt-10 border-t border-line pt-8">
        <label className="check" htmlFor={id("consent")}>
          <input
            type="checkbox"
            required
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            value="true"
            {...a11y("consent")}
          />
          <span>You may contact me by email or phone about this request.</span>
        </label>
        {err("consent") && (
          <p id={id("consent-err")} className="field__error mt-3">
            {err("consent")}
          </p>
        )}
      </div>

      {status.kind === "failed" && (
        <div ref={failRef} tabIndex={-1} role="alert" className="mt-8 border-l-4 border-[#b3261e] bg-[#fbeceb] p-5 outline-none">
          <p className="font-medium">{failText[status.reason]}</p>
          <p className="mt-2">
            Your details are still in the form. For anything urgent, call{" "}
            <a href={site.phone.href} className="link font-medium">
              {site.phone.display}
            </a>
            .
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <button type="submit" className="btn" disabled={sending} aria-disabled={sending}>
          <Roll text={sending ? "Sending…" : CTA_LABEL} />
          <Arrow className="btn__arrow" />
        </button>
        <p className="text-sm text-muted" aria-live="polite">
          {sending ? "Sending your request." : ""}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  optional,
  error,
  errorId,
  children,
}: {
  label: string;
  htmlFor: string;
  optional?: boolean;
  error?: string;
  errorId: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={htmlFor} className="field__label">
        {label} {optional && <span className="req">(optional)</span>}
      </label>
      {children}
      {error && (
        <p id={errorId} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
