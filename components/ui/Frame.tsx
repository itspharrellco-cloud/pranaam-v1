import type { ReactNode } from "react";

/** Thin-line panel with 10px accent squares on the four corners. */
export function Frame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`frame ${className}`}>
      <span className="frame__c" aria-hidden="true" />
      <span className="frame__c" aria-hidden="true" />
      <span className="frame__c" aria-hidden="true" />
      <span className="frame__c" aria-hidden="true" />
      {children}
    </div>
  );
}
