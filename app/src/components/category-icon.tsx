import { type CategoryChoice, categoryOf } from "../design/categories.ts";
import "./category-icon.css";

interface CategoryIconProps {
  category: CategoryChoice;
  size?: number;
  /** Names the icon where no text beside it does; without it the icon is decoration. */
  label?: string;
}

export function CategoryIcon({ category, size = 18, label }: CategoryIconProps) {
  return (
    <svg
      className="category-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {label && <title>{label}</title>}
      <path d={categoryOf(category).icon} />
    </svg>
  );
}
