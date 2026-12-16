import type { ReactNode } from "react";
import { Label } from "@/components/ui/Label";

/** Dark page hero for inner pages. */
export function PageHero({ label, title, line, children }: { label: string; title: string; line: string; children?: ReactNode }) {
  return (
    <section className="theme-dark relative">
      <div className="wrap pt-[clamp(56px,9vw,128px)] pb-[clamp(56px,7vw,112px)]">
        <Label text={label} />
        <h1 className="display t-hero mt-6 max-w-[16ch]">{title}</h1>
        <p className="t-lead mt-8 max-w-[44ch] text-fg-muted">{line}</p>
      </div>
      {children}
    </section>
  );
}
