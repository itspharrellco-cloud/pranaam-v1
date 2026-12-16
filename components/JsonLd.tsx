import { images } from "@/content/images";
import { site, siteUrl } from "@/content/site";

/** LocalBusiness structured data, using only confirmed facts from content/site.ts. */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#business`,
    name: site.name,
    legalName: site.legalName,
    url: siteUrl,
    logo: `${siteUrl}${images.logo.src.src}`,
    image: `${siteUrl}${images.storefront.src.src}`,
    telephone: site.phone.e164,
    email: site.email.display,
    foundingDate: String(site.founded),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${site.address.street}, ${site.address.unit}`,
      addressLocality: site.address.city,
      addressRegion: site.address.regionCode,
      postalCode: site.address.postalCode,
      addressCountry: site.address.countryCode,
    },
    areaServed: "Canada",
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
