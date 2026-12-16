import { WordScrub } from "@/components/motion/WordScrub";

export function Statement({ text }: { text: string }) {
  return (
    <section className="theme-light section-y">
      <div className="wrap">
        <WordScrub text={text} className="t-statement max-w-[24ch]" />
      </div>
    </section>
  );
}
