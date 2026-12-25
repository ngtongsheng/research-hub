// The screens: `preview.html?board=<name>` shows one. `screens.json` gives each its size.

export const BOARDS = [
  "page",
  "page-small",
  "page-nothing-to-show",
  "page-no-vault",
  "page-syncing",
  "page-synced",
  "page-sync-failed",
] as const;

export type BoardName = (typeof BOARDS)[number];
