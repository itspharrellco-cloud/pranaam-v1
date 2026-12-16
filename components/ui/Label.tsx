import type { ElementType } from "react";

type Props = { text: string; as?: ElementType; className?: string; id?: string };

/** Small uppercase label above a heading. */
export function Label({ text, as: Tag = "p", className = "", id }: Props) {
  return (
    <Tag id={id} className={`label ${className}`}>
      {text}
    </Tag>
  );
}
