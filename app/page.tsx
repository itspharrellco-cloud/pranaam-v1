import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { FactStrip } from "@/components/home/FactStrip";
import { WhatWeDo } from "@/components/home/WhatWeDo";
import { HowItWorks } from "@/components/home/HowItWorks";
import { ServiceTabs } from "@/components/home/ServiceTabs";
import { Certifications, Testimonials } from "@/components/sections/Conditional";
import { CtaBand } from "@/components/sections/CtaBand";
import { site } from "@/content/site";
import { ScrollMotion } from "@/components/motion/ScrollMotion";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Trucking and cross-docking in Calgary` },
  description: `Long haul, short haul and dedicated trucks with drivers, plus ${site.facility.size} of cross-dock and storage in ${site.city}. Book a consult.`,
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <FactStrip />
      <WhatWeDo />
      <HowItWorks />
      <ServiceTabs />
      <Testimonials />
      <Certifications />
      <CtaBand id="home-cta" />
      <ScrollMotion />
    </>
  );
}
