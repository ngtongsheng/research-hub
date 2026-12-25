import { FilterChip as Chip } from "../design/filter-chip.tsx";
import { type CategoryChoice, categoryOf } from "../projects/categories.ts";

interface FilterChipProps {
  /** Gives the chip the category's icon and colours; a tag chip has none. */
  category?: CategoryChoice;
  label: string;
  count: number;
  pressed: boolean;
  onClick: () => void;
}

export function FilterChip({ category, label, count, pressed, onClick }: FilterChipProps) {
  const look = category && categoryOf(category);
  return <Chip label={label} count={count} tone={look?.tone} icon={look?.icon} on={pressed} onPick={onClick} />;
}
