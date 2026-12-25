// Short text in a row.

import "./base.css";
import "./caption.css";

interface CaptionProps {
  /** Strong names something; soft is a fact beside it. */
  tone: "strong" | "soft";
  children: string;
}

export function Caption({ tone, children }: CaptionProps) {
  return <span className={`ui-caption ui-caption-${tone}`}>{children}</span>;
}
