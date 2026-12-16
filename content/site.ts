/**
 * Company facts. This is the ONLY place facts about Pranaam Transport live.
 * Every fact here comes from the current website (pranaamtransport.com) or the
 * office sign. Do not add fleet size, staff numbers, certifications, client
 * names, transit times, hours or any other claim without written confirmation
 * from the client.
 */

export const site = {
  name: "Pranaam Transport",
  legalName: "Pranaam Transport Ltd",
  founded: 2010,
  city: "Calgary",
  region: "Alberta",
  tagline: "Calgary-based transport and cross-docking since 2010.",

  facility: {
    size: "20,000 sq ft",
    area: "Foothills Industrial",
    areaLong: "Foothills Industrial, in southeast Calgary",
  },

  address: {
    unit: "Unit 180",
    street: "10 Smed Lane SE",
    city: "Calgary",
    region: "Alberta",
    regionCode: "AB",
    postalCode: "T2C 4T5",
    country: "Canada",
    countryCode: "CA",
  },

  phone: { display: "403-523-7700", href: "tel:+14035237700", e164: "+14035237700" },
  whatsapp: { display: "403-828-8810", href: "https://wa.me/14038288810" },
  email: { display: "info@pranaamtransport.com", href: "mailto:info@pranaamtransport.com" },
  careersEmail: "dispatch@pranaamtransport.com",

  openRoles: ["Class 1 Driver", "5 Tonne Truck Driver"],

  /** Service names, used by the marquee and lists. */
  services: [
    "Long haul",
    "Short haul",
    "Dedicated fleet",
    "Cross-dock",
    "Storage",
    "Local pickup and delivery",
    "Tractor and trailer services",
    "5 tonne with power tailgate",
    "Hot shot service",
    "Final mile across Canada",
  ],

  /* ----------------------------------------------------------------
   * Conditional content. While an array is empty, its section renders
   * nothing at all. Fill these only with material the client supplies.
   * ---------------------------------------------------------------- */
  testimonials: [] as Testimonial[],
  certifications: [] as Certification[],
  fleetNumbers: [] as FleetNumber[],
} as const;

export type Testimonial = { quote: string; name: string; role?: string; company?: string };
export type Certification = { name: string; detail?: string };
export type FleetNumber = { value: string; label: string };

export const fullAddress = `${site.address.unit}, ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}, ${site.address.country}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;

export const careersMailto = (role: string) =>
  `mailto:${site.careersEmail}?subject=${encodeURIComponent(`Application: ${role}`)}`;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/company", label: "Company" },
  { href: "/services", label: "Services" },
] as const;

export const CTA_LABEL = "Book a freight consult";
export const CTA_HREF = "/services#consult";

/** Options for the service select (quick start bar and consult form). */
export const serviceOptions = [
  "Not sure yet",
  "Long haul",
  "Short haul",
  "Dedicated fleet",
  "Cross-dock",
  "Storage",
  "Local pickup and delivery",
] as const;

export const roleOptions = ["Shipper", "Freight broker", "Other"] as const;

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
