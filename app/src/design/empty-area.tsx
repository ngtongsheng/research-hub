// Stands where there is nothing to show. Goes in a `Card`.

import type { ReactNode } from "react";
import "./base.css";
import "./empty-area.css";

interface EmptyAreaProps {
  title: string;
  /** The button that leads out of it. */
  action?: ReactNode;
}

export function EmptyArea({ title, action }: EmptyAreaProps) {
  return (
    <div className="ui-empty-area">
      <p className="ui-empty-area-title">{title}</p>
      {action}
    </div>
  );
}
