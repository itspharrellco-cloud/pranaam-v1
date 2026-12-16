"use client";

import { useEffect, useId, useState, type ReactNode } from "react";

export type AccordionItemData = { key: string; title: ReactNode; body: ReactNode };

type Props = {
  items: AccordionItemData[];
  /** Index open at start (-1 for none) */
  initial?: number;
  onChange?: (index: number) => void;
  headingLevel?: "h3" | "h4";
  titleClassName?: string;
  numbered?: boolean;
  className?: string;
};

/**
 * Single-open accordion. Height animates with grid-template-rows 0fr -> 1fr.
 * Without JS every panel is shown open (collapsed state is keyed on html.js).
 */
export function Accordion({
  items,
  initial = 0,
  onChange,
  headingLevel: H = "h3",
  titleClassName = "t-sub",
  numbered = false,
  className = "",
}: Props) {
  const uid = useId();
  const [open, setOpen] = useState(initial);
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- flips once after hydration
  useEffect(() => setMounted(true), []);

  function toggle(i: number) {
    const next = open === i ? -1 : i;
    setOpen(next);
    if (next !== -1) onChange?.(next);
  }

  return (
    <div className={`border-t border-hair ${className}`}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${uid}-b${i}`;
        const panelId = `${uid}-p${i}`;
        return (
          <div key={item.key} className="border-b border-hair">
            <H className="m-0">
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                className="group flex w-full items-center gap-5 py-5 text-left md:py-6"
              >
                {numbered && <span className="mono w-7 flex-none text-xs text-fg-muted">0{i + 1}</span>}
                <span className={`flex-1 ${titleClassName}`}>{item.title}</span>
                <span
                  className={`sq acc__toggle-icon ${isOpen ? "" : "sq--outline"} group-hover:bg-accent group-hover:text-on-accent`}
                  aria-hidden="true"
                />
              </button>
            </H>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className="acc__panel"
              data-open={isOpen ? "true" : "false"}
              inert={mounted && !isOpen ? true : undefined}
            >
              <div className="acc__inner">
                <div className={`pb-6 pr-[60px] ${numbered ? "pl-12" : ""}`}>{item.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
