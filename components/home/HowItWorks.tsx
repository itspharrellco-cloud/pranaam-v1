import { Photo } from "@/components/ui/Photo";
import { home } from "@/content/copy";

/** Three numbered stages, side by side from tablet up. */
export function HowItWorks() {
  const { label, title, steps } = home.process;
  return (
    <section className="theme-mist section-y" aria-labelledby="process-title">
      <div className="wrap">
        <p className="label">{label}</p>
        <h2 id="process-title" className="display t-section mt-4">
          {title}
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-4 border-t-2 border-ink pt-6">
              <p className="display text-[3.5rem] text-accent-ink" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="text-[1.375rem] font-bold">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="text-fg-muted">{s.text}</p>
              <Photo name={s.image} sizes="(min-width: 768px) 30vw, 100vw" className="mt-2 aspect-[4/3]" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
