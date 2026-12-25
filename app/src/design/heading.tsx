// The app's name (page), and the name of what is shown in full (title).

import type { ReactNode } from "react";
import "./base.css";
import "./heading.css";

interface HeadingProps {
  level: "page" | "title";
  children: ReactNode;
}

export function Heading({ level, children }: HeadingProps) {
  const Element = level === "page" ? "h1" : "h2";
  return <Element className={`ui-heading ui-heading-${level}`}>{children}</Element>;
}
