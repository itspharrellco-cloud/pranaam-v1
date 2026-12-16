import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Year } from "@/components/ui/Year";
import { images } from "@/content/images";
import { site } from "@/content/site";

const pages = [
  { href: "/", label: "Home" },
  { href: "/company", label: "Company" },
  { href: "/company#careers", label: "Careers" },
];
const serviceLinks = [
  { href: "/services#trucking", label: "Trucking" },
  { href: "/services#cross-dock", label: "Cross-dock and storage" },
  { href: "/services#local", label: "Local delivery" },
];

export function Footer() {
  const a = site.address;
  return (
    <footer className="theme-light border-t border-line">
      <div className="wrap grid gap-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12">
        <div className="sm:col-span-2 lg:col-span-4">
          <Link href="/" className="inline-block" aria-label={`${site.name}, home`}>
            <Image src={images.logo.src} alt={images.logo.alt} sizes="200px" className="h-auto w-[180px] md:w-[200px]" />
          </Link>
          <p className="mt-5 max-w-[30ch] text-fg-muted">{site.tagline}</p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <h2 className="label label--plain">Company</h2>
          <ul className="mt-4 space-y-2">
            {pages.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Services" className="lg:col-span-3">
          <h2 className="label label--plain">Services</h2>
          <ul className="mt-4 space-y-2">
            {serviceLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className="label label--plain">Contact</h2>
          <address className="mt-4 not-italic text-fg-muted">
            {a.unit}, {a.street}
            <br />
            {a.city}, {a.regionCode} {a.postalCode}
          </address>
          <ul className="mt-4 space-y-2">
            <li>
              <a href={site.phone.href} className="link">
                {site.phone.display}
              </a>
            </li>
            <li>
              <a href={site.email.href} className="link">
                {site.email.display}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="wrap">
        <div className="flex flex-col gap-2 border-t border-line py-6 text-sm text-fg-muted sm:flex-row sm:justify-between">
          <p>
            © <Suspense fallback={null}><Year /></Suspense> {site.legalName}. All rights reserved.
          </p>
          <Link href="/privacy" className="link w-fit">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
