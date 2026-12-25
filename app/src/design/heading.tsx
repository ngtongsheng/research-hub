// The name of what is shown in full.

import "./base.css";
import "./heading.css";

interface HeadingProps {
  children: string;
}

export function Heading({ children }: HeadingProps) {
  return <h2 className="ui-heading">{children}</h2>;
}
