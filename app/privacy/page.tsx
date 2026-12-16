import type { Metadata } from "next";
import { Label } from "@/components/ui/Label";
import { site } from "@/content/site";
import { ScrollMotion } from "@/components/motion/ScrollMotion";

/*
 * DRAFT: NEEDS CLIENT AND LEGAL REVIEW BEFORE LAUNCH.
 * Written in plain language from what the consult form collects. It has not
 * been checked against PIPEDA or Alberta PIPA by a lawyer.
 */

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} uses the information you send through the freight consult form.`,
  alternates: { canonical: "/privacy" },
  openGraph: { url: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <section className="theme-light">
      <div className="wrap pt-[clamp(56px,8vw,120px)] pb-[clamp(72px,10vw,160px)]">
        <Label text="Privacy" />
        <h1 className="display t-section mt-6">Privacy</h1>
        <div className="mt-10 max-w-[68ch] space-y-8 text-[1.0625rem]">
          <p className="t-lead text-muted">
            This page explains what we collect when you contact {site.legalName} through this website, and what we do with it.
          </p>

          <div>
            <h2 className="t-sub">What the consult form collects</h2>
            <ul className="mt-4 list-disc space-y-1 pl-5">
              <li>Pickup and delivery cities, the service you need, a ready date and a description of the load</li>
              <li>Your name, company, work email and phone number</li>
              <li>Whether you are a shipper, a freight broker or other</li>
              <li>Your permission for us to contact you about the request</li>
            </ul>
          </div>

          <div>
            <h2 className="t-sub">How the request is traced</h2>
            <p className="mt-4">
              With each request we also record the page you first landed on, the page that sent you to us (the referrer), any
              campaign tags in the link you used (utm values) and the time you sent the form. This tells us which advertising or
              listing brought you to us. It does not identify you on its own.
            </p>
          </div>

          <div>
            <h2 className="t-sub">Why we collect it</h2>
            <p className="mt-4">
              We use this information only to reply to your request and suggest a transport or storage setup. We do not sell it.
            </p>
          </div>

          <div>
            <h2 className="t-sub">Where it goes</h2>
            <p className="mt-4">
              The form sends your request to our team by email through an email delivery service (Resend). The website is hosted
              by Vercel. These providers process the data on our behalf and may store it outside Canada.
            </p>
          </div>

          <div>
            <h2 className="t-sub">Site statistics</h2>
            <p className="mt-4">
              The site records clicks on buttons, phone links and WhatsApp links so we can see what is useful. These events do not
              include your name, email, phone number or anything you type.
            </p>
          </div>

          <div>
            <h2 className="t-sub">Your choices</h2>
            <p className="mt-4">
              To see, correct or delete what you sent us, email{" "}
              <a href={site.email.href} className="link">
                {site.email.display}
              </a>{" "}
              or call{" "}
              <a href={site.phone.href} className="link">
                {site.phone.display}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
      <ScrollMotion />
    </section>
  );
}
