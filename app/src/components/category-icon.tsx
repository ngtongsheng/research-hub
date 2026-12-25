import { Icon } from "../design/icon.tsx";
import { type CategoryChoice, categoryOf } from "../projects/categories.ts";

interface CategoryIconProps {
  category: CategoryChoice;
  size?: number;
  label?: string;
}

export function CategoryIcon({ category, size = 18, label }: CategoryIconProps) {
  return <Icon name={categoryOf(category).icon} size={size} label={label} />;
}
