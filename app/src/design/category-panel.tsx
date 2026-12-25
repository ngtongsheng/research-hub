// The details of one thing on its category's ground, under the category's icon and name.

import { type IconSlot, PartIcon, Stack } from "@ngtongsheng/design-system";
import type { ReactNode } from "react";
import type { CategoryTone } from "./category-tone.ts";
import "./base.css";
import "./category-tone.css";
import "./category-panel.css";

interface CategoryPanelProps {
  tone: CategoryTone;
  icon: IconSlot;
  /** The category's name. */
  title: string;
  /** Read out as the name of the panel. */
  label: string;
  children: ReactNode;
}

export function CategoryPanel({ tone, icon, title, label, children }: CategoryPanelProps) {
  return (
    <Stack as="section" gap={16} className={`ui-category-panel ui-tone-${tone}`} aria-label={label}>
      <Stack direction="row" gap={8} align="center">
        <span className="ui-category-panel-icon">
          <PartIcon icon={icon} />
        </span>
        <b>{title}</b>
      </Stack>
      {children}
    </Stack>
  );
}
