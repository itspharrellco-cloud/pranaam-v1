/**
 * Every image on the site, in one place.
 *
 * To swap a placeholder for a real photo:
 *   1. Put the new file in public/images/ (keep the same file name, or change the import).
 *   2. Update `alt` to describe the new photo.
 *   3. Set `placeholder: false`.
 * Width and height come from the static import, so no other change is needed.
 *
 * Alt text describes the scene. Placeholder alt text must never claim to show
 * Pranaam's own trucks, staff or building.
 */
import type { StaticImageData } from "next/image";

import logo from "@/public/images/logo.jpg";
import logoMark from "@/public/images/logo-mark.png";
import storefront from "@/public/images/storefront.jpg";
import heroRoad from "@/public/images/hero-road.jpg";
import heroDock from "@/public/images/hero-dock.jpg";
import longHaul from "@/public/images/long-haul.jpg";
import fiveTonne from "@/public/images/five-tonne.jpg";
import crossDock from "@/public/images/cross-dock.jpg";
import storage from "@/public/images/storage.jpg";
import workshop from "@/public/images/workshop.jpg";
import calgary from "@/public/images/calgary.jpg";

export type SiteImage = {
  src: StaticImageData;
  alt: string;
  /** true = stock placeholder (Unsplash) awaiting a client photo */
  placeholder: boolean;
  /** CSS object-position for cropping */
  position?: string;
};

export const images = {
  logo: { src: logo, alt: "Pranaam Transport", placeholder: false },
  logoMark: { src: logoMark, alt: "Pranaam Transport", placeholder: false },

  storefront: {
    src: storefront,
    alt: "The Pranaam Transport office front, with window signs for cross docking, hot shot service and long-term warehousing",
    placeholder: false,
  },
  heroRoad: {
    src: heroRoad,
    alt: "A semi-truck pulling a loaded trailer along a city highway",
    placeholder: true,
    position: "72% 35%",
  },
  heroDock: {
    src: heroDock,
    alt: "A row of loading dock doors along a warehouse wall",
    placeholder: true,
    position: "50% 60%",
  },
  longHaul: {
    src: longHaul,
    alt: "Aerial view of a truck on a snow-covered highway at dusk",
    placeholder: true,
    position: "50% 70%",
  },
  fiveTonne: {
    src: fiveTonne,
    alt: "A white box truck parked beside a building",
    placeholder: true,
    position: "50% 55%",
  },
  crossDock: {
    src: crossDock,
    alt: "A forklift in a large, brightly lit warehouse",
    placeholder: true,
    position: "50% 55%",
  },
  storage: {
    src: storage,
    alt: "A forklift working between tall pallet racks in a warehouse",
    placeholder: true,
    position: "50% 50%",
  },
  workshop: {
    src: workshop,
    alt: "A mechanic working underneath a truck",
    placeholder: true,
    position: "50% 50%",
  },
  calgary: {
    // Confirm with the client before launch that this is the view they want.
    src: calgary,
    alt: "Downtown Calgary skyline above the Bow River",
    placeholder: true,
    position: "50% 45%",
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;
