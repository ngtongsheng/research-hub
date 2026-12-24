// Gallery boards by PNG name, with the window height of each screenshot. Pure data: the screenshot script imports it
// with Node.

export const BOARDS = {
  "category-icons": 200,
  "search-box": 200,
  "filter-chips": 520,
  "page-switcher": 160,
  "pill-button": 160,
} as const;

export type BoardName = keyof typeof BOARDS;
