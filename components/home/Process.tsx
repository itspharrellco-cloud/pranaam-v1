import { Photo } from "@/components/ui/Photo";
import { Accordion } from "@/components/ui/Accordion";
import { ScrambleLabel } from "@/components/motion/ScrambleLabel";
import { ProcessStage } from "@/components/motion/ProcessStage";
import { home } from "@/content/copy";

/**
 * Desktop: a vertical list that ProcessStage pins and stages with GSAP.
 * Below 768px: an accordion. Both are in the server HTML.
 */
export function Process() {
  const { steps, label } = home.process;
  return (
    <section className="theme-dark" aria-labelledby="process-title">
      <h2 id="process-title" className="sr-only">
        {label}
      </h2>

      {/* Mobile: accordion */}
      <div className="wrap section-y-sm md:hidden">
        <ScrambleLabel text={label} />
        <Accordion
          className="mt-8"
          numbered
          items={steps.map((s) => ({
            key: s.title,
            title: s.title,
            body: (
              <>
                <p className="text-fg-muted">{s.text}</p>
                <Photo name={s.image} sizes="90vw" cutSize={24} className="mt-5 aspect-[4/3]" />
              </>
            ),
          }))}
          initial={0}
        />
      </div>

      {/* Desktop: list, pinned and staged when motion is allowed */}
      <ProcessStage count={steps.length}>
        <div className="wrap process__head">
          <ScrambleLabel text={label} />
        </div>
        <div className="wrap process__stage">
          <div className="process__rail flex-col justify-center" aria-hidden="true">
            <div className="relative flex h-[min(56vh,420px)] flex-col justify-between pl-6">
              <span className="absolute top-0 bottom-0 left-0 w-px bg-line-dark" />
              <span data-rail-fill className="absolute top-0 bottom-0 left-0 w-[3px] -translate-x-px origin-top bg-yellow" style={{ transform: "scaleY(0.333)" }} />
              {steps.map((s, i) => (
                <span key={s.title} data-rail-num className="mono text-sm text-muted-dark data-[active=true]:text-paper" data-active={i === 0}>
                  0{i + 1}
                </span>
              ))}
            </div>
          </div>
          <ol className="process__steps">
            {steps.map((s, i) => (
              <li
                key={s.title}
                data-step
                className="process__step grid grid-cols-[72px_minmax(0,5fr)_minmax(0,6fr)] items-center gap-x-[clamp(24px,4vw,72px)] border-t border-line-dark py-12 first:border-t-0"
              >
                <span className="process__num mono self-start pt-3 text-sm text-muted-dark">0{i + 1}</span>
                <div className="process__copy" data-step-copy>
                  <h3 className="display t-section">{s.title}</h3>
                  <p className="t-lead mt-6 max-w-[34ch] text-fg-muted">{s.text}</p>
                </div>
                <div className="process__media relative aspect-[4/3]" data-step-media>
                  <Photo name={s.image} sizes="(min-width: 768px) 50vw, 100vw" cutSize={48} reveal={false} className="absolute inset-0 h-full" />
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="process__bar absolute right-0 bottom-0 left-0 h-1 bg-line-dark" aria-hidden="true">
          <span data-bar-fill className="block h-full origin-left bg-yellow" style={{ transform: "scaleX(0)" }} />
        </div>
      </ProcessStage>
    </section>
  );
}
