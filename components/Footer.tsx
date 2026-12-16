import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { FooterDots } from "@/components/motion/FooterDots";
import { FooterWordmark } from "@/components/motion/FooterWordmark";
import { Year } from "@/components/ui/Year";
import { images } from "@/content/images";
import { site } from "@/content/site";

const links = [
  { href: "/", label: "Home" },
  { href: "/company", label: "Company" },
  { href: "/services", label: "Services" },
  { href: "/company#careers", label: "Careers" },
  { href: "/privacy", label: "Privacy" },
];

export function Footer() {
  const a = site.address;
  return (
    <footer className="theme-dark dots relative isolate -mt-px overflow-hidden">
      <FooterDots />
      <div className="wrap relative pt-[clamp(64px,8vw,128px)]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block bg-paper p-4 pr-6 cut-br" style={{ ["--cut" as string]: "16px" }}>
              <Image src={images.logo.src} alt={images.logo.alt} sizes="220px" className="h-auto w-[200px] md:w-[220px]" />
            </Link>
            <p className="t-sub mt-8 max-w-[22ch]">{site.tagline}</p>
          </div>

          <div className="md:col-span-4">
            <h2 className="label">Contact</h2>
            <address className="mt-5 not-italic text-muted-dark">
              {a.unit}, {a.street}
              <br />
              {a.city}, {a.region} {a.postalCode}
              <br />
              {a.country}
            </address>
            <ul className="mt-5 space-y-2">
              <li>
                <a href={site.phone.href} className="link">
                  Phone {site.phone.display}
                </a>
              </li>
              <li>
                <a href={site.whatsapp.href} className="link" target="_blank" rel="noopener noreferrer">
                  WhatsApp {site.whatsapp.display}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={site.email.href} className="link">
                  {site.email.display}
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Footer" className="md:col-span-3">
            <h2 className="label">Pages</h2>
            <ul className="mt-5 space-y-2">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-line-dark pt-6 text-sm text-muted-dark sm:flex-row sm:justify-between">
          <p>
            © <Suspense fallback={null}><Year /></Suspense> {site.legalName}. All rights reserved.
          </p>
          <p>{site.address.city}, {site.address.region}</p>
        </div>
      </div>
      <FooterWordmark text={site.name} />
    </footer>
  );
}
