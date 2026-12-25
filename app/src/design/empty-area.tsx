// Stands where there is nothing to show, in the middle of the room it is given.

import { Stack } from "@ngtongsheng/design-system";
import type { ReactNode } from "react";
import "./base.css";
import "./empty-area.css";

interface EmptyAreaProps {
  title: string;
  /** A quieter line under the title. */
  hint?: string;
  /** The way on: a button, or a sentence that says it. */
  action?: ReactNode;
}

export function EmptyArea({ title, hint, action }: EmptyAreaProps) {
  return (
    <Stack gap={8} align="center" className="ui-empty-area">
      <p className="ui-empty-area-title">{title}</p>
      {hint && <p className="ui-empty-area-hint">{hint}</p>}
      {action}
    </Stack>
  );
}
