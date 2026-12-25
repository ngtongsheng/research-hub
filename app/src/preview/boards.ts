// Board names: `preview.html?board=<name>` shows one. The screens among them are sized in `screens.json`.

export const BOARDS = [
  "category-icons",
  "search-box",
  "filter-chips",
  "page-switcher",
  "pill-button",
  "project-cards",
  "project-card-edge-cases",
  "detail-panel",
  "page",
  "page-nothing-to-show",
  "page-syncing",
  "page-synced",
  "page-sync-failed",
] as const;

export type BoardName = (typeof BOARDS)[number];
