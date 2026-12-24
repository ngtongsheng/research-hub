// Gallery boards by PNG name, with the window height of each screenshot. Pure data: the screenshot script imports it
// with Node.

export const BOARDS = {
  "category-icons": 200,
  "search-box": 200,
  "filter-chips": 520,
  "page-switcher": 160,
  "pill-button": 160,
  "project-cards": 880,
  "project-card-edge-cases": 320,
  "detail-panel": 560,
  page: 1016,
  "page-nothing-to-show": 240,
  "page-syncing": 320,
  "page-synced": 320,
  "page-sync-failed": 320,
} as const;

export type BoardName = keyof typeof BOARDS;
