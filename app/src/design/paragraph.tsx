// Sentences. Blank lines in the text stay.

import "./base.css";
import "./paragraph.css";

interface ParagraphProps {
  children: string;
}

export function Paragraph({ children }: ParagraphProps) {
  return <p className="ui-paragraph">{children}</p>;
}
