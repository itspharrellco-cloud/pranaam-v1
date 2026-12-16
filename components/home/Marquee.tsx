import { MarqueeMotion } from "@/components/motion/MarqueeMotion";
import { site } from "@/content/site";

function Items({ dark }: { dark: boolean }) {
  return (
    <>
      {site.services.map((s) => (
        <span key={s} className="flex items-center">
          <span className="display px-6 text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] whitespace-nowrap md:px-9">{s}</span>
          <span className={`block size-3 flex-none ${dark ? "bg-yellow" : "bg-purple"}`} />
        </span>
      ))}
    </>
  );
}

/** Two crossed bands of the service names. Duplicate tracks are aria-hidden. */
export function Marquee() {
  return (
    <section className="theme-light relative overflow-hidden py-[clamp(56px,7vw,112px)]" aria-label="Services we offer">
      <MarqueeMotion>
        <div className="relative">
          <div className="marquee__band border-y border-line bg-mist text-ink" style={{ transform: "rotate(-3deg)" }} data-band="1">
            <div className="marquee__track py-5 md:py-7" data-track>
              <div className="flex" data-copy>
                <Items dark={false} />
              </div>
              <div className="flex" aria-hidden="true" data-copy>
                <Items dark={false} />
              </div>
            </div>
          </div>
          <div className="marquee__band relative -mt-2 bg-ink text-paper md:absolute md:top-0 md:mt-0" style={{ transform: "rotate(3deg)" }} data-band="2">
            <div className="marquee__track py-5 md:py-7" data-track>
              <div className="flex" aria-hidden="true" data-copy>
                <Items dark />
              </div>
              <div className="flex" aria-hidden="true" data-copy>
                <Items dark />
              </div>
            </div>
          </div>
        </div>
      </MarqueeMotion>
    </section>
  );
}
