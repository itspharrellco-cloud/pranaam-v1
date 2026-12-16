import type { ElementType } from "react";
export function ScrambleLabel({ text, as: Tag = "p", className = "", id }: { text: string; as?: ElementType; className?: string; id?: string }) {
  return <Tag id={id} className={`label ${className}`}>{text}</Tag>;
}
