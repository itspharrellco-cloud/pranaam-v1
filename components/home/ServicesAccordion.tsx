"use client";

import { useState } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ScrambleLabel } from "@/components/motion/ScrambleLabel";
import { home } from "@/content/copy";

/** Opening an item closes the others and wipes in its image on the right. */
export function ServicesAccordion() {
  const { items, title, label, more } = home.services;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);

  function onChange(i: number) {
    if (i === active) return;
    setPrev(active);
    setActive(i);
  }

  return (
    <section className="theme-light section-y" aria-labelledby="services-title">
      <div className="wrap grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <ScrambleLabel text={label} />
          <h2 id="services-title" className="display t-section mt-5 max-w-[14ch]">
            {title}
          </h2>
          <Accordion
            className="mt-10"
            onChange={onChange}
            items={items.map((it, i) => ({
              key: it.title,
              title: it.title,
              body: (
                <>
                  <p className="t-lead text-fg-muted">{it.text}</p>
                  <Photo name={items[i].image} sizes="90vw" cutSize={24} className="mt-5 aspect-[16/10] md:hidden" />
                </>
              ),
            }))}
          />
          <div className="mt-10">
            <ButtonLink href="/services" variant="outline">
              {more}
            </ButtonLink>
          </div>
        </div>

        <div className="relative hidden md:col-span-5 md:col-start-8 md:block" aria-hidden="true">
          <div className="sticky top-[calc(var(--anchor-offset)+8px)] aspect-[4/5] w-full overflow-hidden cut-tr" style={{ ["--cut" as string]: "48px" }}>
            {items.map((it, i) => (
              <div
                key={it.title}
                className="svc-img absolute inset-0"
                data-state={i === active ? "active" : i === prev ? "prev" : "idle"}
              >
                <Photo name={it.image} decorative sizes="40vw" cut={null} reveal={false} className="h-full w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
