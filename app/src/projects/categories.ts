// The ten category ids are fixed by the vault's note format. Each has a label, a tone and an icon of the design.

import type { IconSlot } from "@ngtongsheng/design-system";
import type { CategoryTone } from "../design/category-tone.ts";
import { appWindow, code, microphone, processor, puzzle, robot, terminal, video, wrench } from "../design/icon.tsx";

interface CategoryLook {
  label: string;
  tone: CategoryTone;
  icon: IconSlot;
}

export const CATEGORIES = {
  "coding-agents": { label: "Coding agents", tone: "coding-agents", icon: code },
  "agent-frameworks": { label: "Agent frameworks", tone: "agent-frameworks", icon: robot },
  "mcp-and-skills": { label: "MCP and skills", tone: "mcp-and-skills", icon: puzzle },
  "cli-and-terminal": { label: "Terminal", tone: "cli-and-terminal", icon: terminal },
  "dev-tools": { label: "Dev tools", tone: "dev-tools", icon: wrench },
  "local-inference": { label: "Local AI", tone: "local-inference", icon: processor },
  "speech-and-audio": { label: "Speech and audio", tone: "speech-and-audio", icon: microphone },
  "image-and-video": { label: "Image and video", tone: "image-and-video", icon: video },
  apps: { label: "Apps", tone: "apps", icon: appWindow },
  other: { label: "Other", tone: "other", icon: "more" },
} as const satisfies Record<string, CategoryLook>;

export type CategoryId = keyof typeof CATEGORIES;

export const CATEGORY_IDS = Object.keys(CATEGORIES).filter(isCategoryId);

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && Object.hasOwn(CATEGORIES, value);
}

/** A category, or the choice that clears the category filter. */
export type CategoryChoice = CategoryId | "all";

const ALL: CategoryLook = { label: "All", tone: "all", icon: "grid" };

export const categoryOf = (choice: CategoryChoice): CategoryLook => (choice === "all" ? ALL : CATEGORIES[choice]);
