// Sentences. Blank lines in the text stay.

import type { ReactNode } from "react";
import "./base.css";
import "./paragraph.css";

interface ParagraphProps {
  /** Text, with at most a drawing in the line. */
  children: ReactNode;
}

export function Paragraph({ children }: ParagraphProps) {
  return <p className="ui-paragraph">{children}</p>;
}
