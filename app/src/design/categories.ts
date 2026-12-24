// The ten category ids are fixed by the vault's note format; labels and icon paths (24x24, stroked) are the design's.

export const CATEGORIES = {
  "coding-agents": { label: "Coding agents", icon: "M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12" },
  "agent-frameworks": { label: "Agent frameworks", icon: "M12 3v4M6 7h12v11H6zM9 12h.01M15 12h.01M3 11v4M21 11v4" },
  "mcp-and-skills": { label: "MCP and skills", icon: "M5 8h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H5z" },
  "cli-and-terminal": { label: "Terminal", icon: "M4 5h16v14H4zM7 9l3 3-3 3M12 15h5" },
  "dev-tools": { label: "Dev tools", icon: "M15 4a5 5 0 0 0-4 7l-7 7 2 2 7-7a5 5 0 0 0 7-6l-3 3-3-3 3-3z" },
  "local-inference": {
    label: "Local AI",
    icon: "M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  },
  "speech-and-audio": {
    label: "Speech and audio",
    icon: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M6 11a6 6 0 0 0 12 0M12 17v4",
  },
  "image-and-video": { label: "Image and video", icon: "M4 5h16v14H4zM10 9l5 3-5 3z" },
  apps: { label: "Apps", icon: "M4 5h16v14H4zM4 9h16" },
  other: { label: "Other", icon: "M5 12h.01M12 12h.01M19 12h.01" },
} as const;

export type CategoryId = keyof typeof CATEGORIES;

export const CATEGORY_IDS = Object.keys(CATEGORIES).filter(isCategoryId);

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && Object.hasOwn(CATEGORIES, value);
}

/** A category, or the choice that clears the category filter. */
export type CategoryChoice = CategoryId | "all";

const ALL = { label: "All", icon: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" };

export const categoryOf = (choice: CategoryChoice) => (choice === "all" ? ALL : CATEGORIES[choice]);
