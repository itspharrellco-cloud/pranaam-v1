import type { CSSProperties } from "react";

/**
 * Hover text roll: each letter slides up and a copy (drawn with text-shadow)
 * slides in from below, letter by letter. See .roll in globals.css.
 * Screen readers get the plain text once; the split letters are hidden.
 * Server-safe: no hooks, the markup is the same with or without JS.
 */
export function Roll({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`roll ${className}`}>
      <span className="roll__vis" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}
