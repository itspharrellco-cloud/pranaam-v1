import type { Metadata, Viewport } from "next";
import { Outfit, Hanken_Grotesk, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { PageWipe } from "@/components/motion/PageWipe";
import { Tracking } from "@/components/Tracking";
import { JsonLd } from "@/components/JsonLd";
import { allowIndexing, site, siteUrl } from "@/content/site";

const outfit = Outfit({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-outfit" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-hanken" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} | Trucking and cross-docking in Calgary`,
    template: `%s | ${site.name}`,
  },
  description: `Long haul, short haul, dedicated fleet, and a ${site.facility.size} cross-dock in ${site.city}. ${site.tagline}`,
  applicationName: site.name,
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: site.name,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

// Adds `js` to <html> before first paint. CSS uses it to set hidden start
// states, so without JavaScript every piece of content stays visible.
const jsFlag = `document.documentElement.classList.add("js")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-CA"
      className={`${outfit.variable} ${hanken.variable} ${geistMono.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsFlag }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Nav />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <JsonLd />
        <SmoothScroll />
        <PageWipe />
        <Tracking />
      </body>
    </html>
  );
}
