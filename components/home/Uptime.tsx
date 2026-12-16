import { Frame } from "@/components/ui/Frame";
import { Photo } from "@/components/ui/Photo";
import { ScrambleLabel } from "@/components/motion/ScrambleLabel";
import { home } from "@/content/copy";

/** Framed panel on mist with the dot grid. */
export function Uptime() {
  const { label, title, text } = home.uptime;
  return (
    <section className="theme-mist dots section-y" aria-labelledby="uptime-title">
      <div className="wrap">
        <Frame className="grid gap-10 bg-mist p-5 md:grid-cols-12 md:items-center md:gap-8 md:p-8">
          <Photo name="workshop" sizes="(min-width: 768px) 55vw, 100vw" cut="bl" cutSize={40} className="aspect-[4/3] md:col-span-7" />
          <div className="md:col-span-5 md:pl-4 lg:pl-10">
            <ScrambleLabel text={label} />
            <h2 id="uptime-title" className="display t-section mt-5">
              {title}
            </h2>
            <p className="t-lead mt-6 max-w-[32ch] text-fg-muted">{text}</p>
          </div>
        </Frame>
      </div>
    </section>
  );
}
