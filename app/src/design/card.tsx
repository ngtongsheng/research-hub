// A framed box that stacks its content.

import type { ReactNode } from "react";
import type { CategoryTone } from "./category-tone.ts";
import "./base.css";
import "./card.css";
import "./category-tone.css";

interface CardProps {
  /** A category's tone has more room inside, for reading. */
  tone: "surface" | CategoryTone;
  /** Read out as the name of the box. */
  label?: string;
  children: ReactNode;
}

export function Card({ tone, label, children }: CardProps) {
  const look = tone === "surface" ? "ui-card-surface" : `ui-card-toned ui-tone-${tone}`;
  return (
    <section className={`ui-card ${look}`} aria-label={label}>
      {children}
    </section>
  );
}
