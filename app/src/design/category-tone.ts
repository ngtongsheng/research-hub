// The colours of the categories. They are in category-tone.css, one class `ui-tone-<tone>` each.

export const CATEGORY_TONES = [
  "all",
  "coding-agents",
  "agent-frameworks",
  "mcp-and-skills",
  "cli-and-terminal",
  "dev-tools",
  "local-inference",
  "speech-and-audio",
  "image-and-video",
  "apps",
  "other",
] as const;

/** `all` is white with ink, for the choice of every category. */
export type CategoryTone = (typeof CATEGORY_TONES)[number];
