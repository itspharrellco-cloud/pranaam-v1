import type { ReactNode } from "react";
export function ProcessStage({ children }: { children: ReactNode; count: number }) {
  return <div className="process relative hidden md:block">{children}</div>;
}
