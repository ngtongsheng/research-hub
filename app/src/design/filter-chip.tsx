// Filters a list by a category (with tone and icon) or by a tag (without).

import type { CategoryTone } from "./category-tone.ts";
import { Icon, type IconName } from "./icon.tsx";
import "./base.css";
import "./category-tone.css";
import "./filter-chip.css";

interface FilterChipProps {
  label: string;
  count: number;
  tone?: CategoryTone;
  icon?: IconName;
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
      {icon && <Icon name={icon} size={18} />}
      <span>{label}</span> <span className="ui-filter-chip-count">{count}</span>
    </button>
  );
}
