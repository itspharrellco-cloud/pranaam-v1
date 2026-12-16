import type { Metadata } from "next";
import { SplitHero } from "@/components/home/SplitHero";
import { QuickStart } from "@/components/home/QuickStart";
import { Statement } from "@/components/home/Statement";
import { Process } from "@/components/home/Process";
import { ServicesAccordion } from "@/components/home/ServicesAccordion";
import { Marquee } from "@/components/home/Marquee";
import { Uptime } from "@/components/home/Uptime";
import { Certifications, Testimonials } from "@/components/sections/Conditional";
import { CtaBand } from "@/components/sections/CtaBand";
import { home } from "@/content/copy";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Trucking and cross-docking in Calgary` },
  description: `Long haul, short haul and dedicated trucks with drivers, plus ${site.facility.size} of cross-dock and storage in ${site.city}. Book a freight consult.`,
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <>
      <SplitHero />
      <QuickStart />
      <Statement text={home.statement} />
      <Process />
      <ServicesAccordion />
      <Marquee />
      <Uptime />
      <Testimonials />
      <Certifications />
      <CtaBand id="home-cta" />
    </>
  );
}
