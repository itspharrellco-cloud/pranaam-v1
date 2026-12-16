import { ScrambleLabel } from "@/components/motion/ScrambleLabel";
import { Frame } from "@/components/ui/Frame";
import { site } from "@/content/site";

/*
 * These sections read from content/site.ts. While their arrays are empty they
 * render nothing at all (no heading, no gap, no "coming soon").
 */

export function Testimonials() {
  const list = site.testimonials;
  if (!list.length) return null;
  return (
    <section className="theme-light section-y" aria-labelledby="testimonials-title">
      <div className="wrap">
        <ScrambleLabel text="Customers" />
        <h2 id="testimonials-title" className="display t-section mt-5">
          What customers say
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {list.map((t) => (
            <figure key={t.quote} className="border-t border-hair pt-8">
              <blockquote className="t-sub">“{t.quote}”</blockquote>
              <figcaption className="mt-6 text-fg-muted">
                {t.name}
                {t.role ? `, ${t.role}` : ""}
                {t.company ? `, ${t.company}` : ""}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Certifications({ theme = "light" }: { theme?: "light" | "mist" }) {
  const list = site.certifications;
  if (!list.length) return null;
  return (
    <section className={`theme-${theme} section-y-sm`} aria-labelledby="certs-title">
      <div className="wrap">
        <ScrambleLabel text="Certifications" />
        <h2 id="certs-title" className="sr-only">
          Certifications
        </h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((c) => (
            <li key={c.name}>
              <Frame className="h-full p-6">
                <p className="t-sub">{c.name}</p>
                {c.detail && <p className="mt-2 text-fg-muted">{c.detail}</p>}
              </Frame>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FleetNumbers() {
  const list = site.fleetNumbers;
  if (!list.length) return null;
  return (
    <section className="theme-dark section-y-sm" aria-labelledby="fleet-numbers-title">
      <div className="wrap">
        <h2 id="fleet-numbers-title" className="sr-only">
          Fleet in numbers
        </h2>
        <dl className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((n) => (
            <div key={n.label} className="flex flex-col border-t border-hair pt-6">
              <dt className="label order-2 mt-3">{n.label}</dt>
              <dd className="display t-hero">{n.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
