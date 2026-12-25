// Every drawing of the app, on a 24 x 24 grid. Lines, except for the star.

import "./base.css";
import "./icon.css";

const PATHS = {
  // Categories
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  code: "M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12",
  robot: "M12 3v4M6 7h12v11H6zM9 12h.01M15 12h.01M3 11v4M21 11v4",
  puzzle: "M5 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H5z",
  terminal: "M4 5h16v14H4zM7 9l3 3-3 3M12 15h5",
  wrench: "M15 4a5 5 0 0 0-4 7l-7 7 2 2 7-7a5 5 0 0 0 7-6l-3 3-3-3 3-3z",
  processor: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  microphone: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M6 11a6 6 0 0 0 12 0M12 17v4",
  video: "M4 5h16v14H4zM10 9l5 3-5 3z",
  window: "M4 5h16v14H4zM4 9h16",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  // Controls and facts
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16.5 16.5 21 21",
  star: "M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7-5.9-3.4-5.9 3.4 1.3-6.7L2.5 9.5l6.6-.8z",
} as const;

export type IconName = keyof typeof PATHS;

export const ICON_NAMES = Object.keys(PATHS) as IconName[];

interface IconProps {
  name: IconName;
  /** In px. */
  size: number;
  /** Width of the lines, on the 24 x 24 grid. */
  stroke?: number;
  /** Names the icon where no text beside it does; without it the icon is decoration. */
  label?: string;
}

export function Icon({ name, size, stroke = 2.2, label }: IconProps) {
  const filled = name === "star";
  return (
    <svg
      className="ui-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke={filled ? "none" : "currentColor"}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {label && <title>{label}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}
