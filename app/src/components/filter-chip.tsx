import type { CategoryChoice } from "../design/categories.ts";
import { CategoryIcon } from "./category-icon.tsx";
import "./filter-chip.css";

interface FilterChipProps {
  /** Gives the chip the category's icon and colours; a tag chip has none. */
  category?: CategoryChoice;
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}

export function FilterChip({ category, label, count, pressed, onClick }: FilterChipProps) {
  return (
    <button type="button" className="filter-chip" data-category={category} aria-pressed={pressed} onClick={onClick}>
      {category && <CategoryIcon category={category} />}
      <span>{label}</span> <span className="filter-chip-count">{count}</span>
    </button>
  );
}
