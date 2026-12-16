import { home } from "@/content/copy";

/** Four big facts under the hero, divided by hairlines. */
export function FactStrip() {
  return (
    <section aria-label="Key facts" className="border-b border-line">
      <dl className="wrap grid sm:grid-cols-2 xl:grid-cols-4">
        {home.facts.map((f) => (
          <div key={f.label} className="fact">
            <dt className="text-[0.9375rem] text-fg-muted">{f.label}</dt>
            <dd className="display text-[clamp(1.75rem,0.8rem+1.6vw,2.5rem)]">
              {/^\d{1,3}(,\d{3})+$/.test(f.value) ? (
                // Counts up once on scroll (ScrollMotion); screen readers get the final number only
                <>
                  <span className="sr-only">{f.value}</span>
                  <span className="tnum" aria-hidden="true" data-count>
                    {f.value}
                  </span>
                </>
              ) : (
                f.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
