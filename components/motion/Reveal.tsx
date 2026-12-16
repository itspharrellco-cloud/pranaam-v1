import type { ReactNode } from "react";
export function Reveal({ children, className = "" }: { children: ReactNode; from?: string; className?: string }) {
  return <div className={className}>{children}</div>;
}
