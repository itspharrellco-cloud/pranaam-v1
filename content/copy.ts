/**
 * Page copy. Facts (year, size, phone, area) are pulled from content/site.ts
 * so they are never typed twice.
 */
import type { ImageKey } from "./images";
import { site } from "./site";

const size = site.facility.size;

export const home = {
  h1: "Trucking and cross-docking in Calgary",
  heroLabel: "Trucking · Cross-dock · Final mile",
  quickStart: {
    title: "Plan a load",
    step: "Step 1 / 2",
    submit: "Continue",
    next: "Next: your name and contact details.",
  },
  /** Big numbers under the hero. Every value comes from site.ts. */
  facts: [
    { value: size.replace(" sq ft", ""), label: "sq ft cross-dock and storage" },
    { value: String(site.founded), label: `Started in ${site.city}` },
    { value: site.facility.area.split(" ")[0], label: `Industrial area, SE ${site.city}` },
    { value: "Canada", label: "Final mile delivery" },
  ],
  what: {
    label: "What we do",
    title: "Move it. Dock it.",
    more: "All services",
  },
  local: {
    label: "Local pickup and delivery",
    value: "5 tonne",
    text: "Trucks with power tailgates, for addresses without a loading dock.",
    href: "/services#local",
  },
  hero: [
    {
      href: "/services#trucking",
      title: "Move it",
      line: "Long haul, short haul and dedicated trucks with drivers",
      tags: ["Long haul", "Short haul", "Dedicated fleet"],
      image: "heroRoad" as ImageKey,
      theme: "dark" as const,
    },
    {
      href: "/services#cross-dock",
      title: "Dock it",
      line: `${size} of cross-dock and storage in ${site.city}`,
      tags: ["Cross-dock", "Storage"],
      image: "heroDock" as ImageKey,
      theme: "light" as const,
    },
  ],
  statement: "We run the trucks, the drivers and the dock, so your team can run the business.",
  process: {
    label: "Process",
    title: "How it works",
    steps: [
      {
        title: "Tell us the load",
        text: "Share the pickup, the delivery and what you are moving. We match it to a single truck, a dedicated fleet or dock space.",
        image: "longHaul" as ImageKey,
      },
      {
        title: "We move or dock it",
        text: `Our drivers take it on the road, or it comes through our ${size} facility in ${site.facility.area} for transfer or storage.`,
        image: "crossDock" as ImageKey,
      },
      {
        title: "It reaches the door",
        text: `We handle local pickup and delivery in ${site.city} and final mile delivery across Canada.`,
        image: "fiveTonne" as ImageKey,
      },
    ],
  },
  services: {
    label: "Services",
    title: "What we carry and how",
    details: "Details",
    items: [
      {
        title: "Long haul and short haul",
        text: "One load or a regular run, with the truck and driver supplied.",
        image: "longHaul" as ImageKey,
        href: "/services#trucking",
      },
      {
        title: "Dedicated fleet",
        text: "From one truck to a full fleet set up around your requirements. You skip driver management and fleet upkeep.",
        image: "heroRoad" as ImageKey,
        href: "/services#trucking",
      },
      {
        title: "Cross-dock and storage",
        text: `Short-term transfer or long-term space in the same ${site.city} facility.`,
        image: "storage" as ImageKey,
        href: "/services#cross-dock",
      },
      {
        title: "Local pickup and delivery",
        text: "5 tonne trucks with power tailgates, for addresses without a loading dock.",
        image: "fiveTonne" as ImageKey,
        href: "/services#local",
      },
    ],
    more: "All services",
  },
  uptime: {
    label: "Uptime",
    title: "Built to keep moving",
    text: "Repairs happen in our own workshop. If a truck is off the road, a standby truck covers the run.",
  },
};

export const cta = {
  label: "Get started",
  title: "Have a load to move?",
  callShort: "Call us",
  call: `Or call ${site.phone.display}`,
};

export const company = {
  hero: {
    label: "Company",
    h1: `Calgary built. Since ${site.founded}.`,
    line: "A transport company with its own trucks, drivers, workshop and dock.",
  },
  who: {
    label: "Who we are",
    text: `Pranaam Transport started in ${site.city} in ${site.founded}. Companies come to us for delivery without the work of managing drivers and maintaining trucks. Some need a single truck. Others need a fleet set up for them.`,
  },
  name: {
    // Client approval pending (see README, "Ask the client before launch").
    label: "The name",
    word: "Pranaam",
    line: "In our name is a simple idea: we are here to serve.",
  },
  facility: {
    label: "The facility",
    figure: size,
    text: `Our cross-dock is in ${site.facility.areaLong}. Use it for a quick transfer or for longer-term storage.`,
    button: "Get directions",
  },
  uptime: {
    label: "Fleet and uptime",
    items: [
      { title: "In-house workshop", text: "Repairs are done by our own shop, so trucks get back on the road sooner." },
      { title: "Standby trucks", text: "A spare truck steps in when one is being repaired." },
    ],
  },
  careers: {
    label: "Careers",
    title: "Drive with us",
    button: "Send your resume",
  },
};

export const services = {
  hero: {
    label: "Services and contact",
    h1: "Pick a service, or tell us the problem.",
    line: "If you are not sure what you need, describe the load and we will suggest a setup.",
  },
  jump: [
    { id: "trucking", label: "Trucking" },
    { id: "cross-dock", label: "Cross-dock and storage" },
    { id: "local", label: "Local delivery" },
    { id: "consult", label: "Contact" },
  ],
  blocks: [
    {
      id: "trucking",
      label: "Trucking",
      title: "Long haul, short haul and dedicated fleet",
      text: "We supply the truck and the driver for single loads, regular runs or a dedicated fleet. Tractor and trailer services and hot shot service are available too.",
      goodFor: ["Regular lanes", "Extra capacity", "Companies without their own drivers"],
      image: "longHaul" as ImageKey,
    },
    {
      id: "cross-dock",
      label: "Cross-dock and storage",
      title: "Cross-dock and storage",
      text: `Freight arrives on one truck and leaves on another, or stays with us until you need it. Our facility covers ${size}.`,
      goodFor: ["Transfers between trucks", "Short-term overflow", "Long-term storage"],
      image: "storage" as ImageKey,
    },
    {
      id: "local",
      label: "Local delivery",
      title: "Local pickup and delivery",
      text: "5 tonne trucks with power tailgates handle pickups and deliveries where there is no dock. We also do final mile delivery across Canada.",
      goodFor: ["Retail and office addresses", "Sites without a dock", "Final mile"],
      image: "fiveTonne" as ImageKey,
    },
  ],
  consult: {
    label: "Contact",
    title: "Book a consult",
    line: "Tell us what you are moving and where. We will come back with a suggested setup.",
  },
};
