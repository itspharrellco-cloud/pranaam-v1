import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "solid" | "outline";
  size?: "md" | "sm" | "lg";
  /** Show a trailing arrow */
  arrow?: boolean;
  /** Marks the link as a CTA for analytics (value = where on the page). */
  cta?: string;
  external?: boolean;
  className?: string;
};

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export function ButtonLink({ href, children, variant = "solid", size = "md", arrow = false, cta, external, className = "" }: Props) {
  const cls = ["btn", variant === "outline" && "btn--outline", size === "sm" && "btn--sm", size === "lg" && "btn--lg", className]
    .filter(Boolean)
    .join(" ");
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow className="btn__arrow" />}
    </>
  );
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" data-cta={cta}>
        {inner}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  }
  if (href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} data-cta={cta}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} data-cta={cta}>
      {inner}
    </Link>
  );
}
