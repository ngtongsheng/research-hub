// Filters a list by a category (with tone and icon) or by a tag (without).

import { type IconSlot, PartIcon, Stack } from "@ngtongsheng/design-system";
import type { CategoryTone } from "./category-tone.ts";
import "./base.css";
import "./category-tone.css";
import "./filter-chip.css";

interface FilterChipProps {
  label: string;
  count: number;
  tone?: CategoryTone;
  icon?: IconSlot;
  on: boolean;
  onPick: () => void;
}

export function FilterChip({ label, count, tone, icon, on, onPick }: FilterChipProps) {
  return (
    <button
      type="button"
      className={tone ? `ui-filter-chip ui-filter-chip-toned ui-tone-${tone}` : "ui-filter-chip"}
      aria-pressed={on}
      onClick={onPick}
    >
      <Stack as="span" direction="row" gap={8} align="center">
        {icon && (
          <span className="ui-filter-chip-icon">
            <PartIcon icon={icon} />
          </span>
        )}
        <span>{label}</span> <span className="ui-filter-chip-count">{count}</span>
      </Stack>
    </button>
  );
}
