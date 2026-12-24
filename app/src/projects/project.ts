// A project note's properties, narrowed from untrusted input. Contract: the vault's research/note-format.md.

import { CATEGORIES, type CategoryId } from "../design/categories.ts";

export type Project = ReturnType<typeof toProject>;

/** Throws when the note lacks what a project cannot do without: a property mapping with a web url. */
export function toProject(path: string, properties: unknown, about: string) {
  if (!isRecord(properties)) throw new Error("frontmatter is not a list of properties");
  const url = webUrl(properties.url);
  const segments = url.pathname.split("/").filter(Boolean);
  const name = segments.pop() ?? url.hostname;
  return {
    path,
    url: url.href,
    owner: segments.join("/") || url.hostname,
    name,
    summary: textOf(properties.summary) ?? "",
    category: categoryId(properties.category),
    tags: Array.isArray(properties.tags) ? properties.tags.map(tagOf).filter((tag) => tag !== null) : [],
    license: textOf(properties.license),
    stars: starCount(properties.stars),
    lastCommit: textOf(properties.last_commit),
    about,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// The url is later handed to the system to open, so only web addresses pass.
function webUrl(value: unknown): URL {
  const url = typeof value === "string" ? URL.parse(value) : null;
  if (url === null || (url.protocol !== "https:" && url.protocol !== "http:")) {
    throw new Error("url is missing or not a web address");
  }
  return url;
}

const textOf = (value: unknown): string | null => (typeof value === "string" && value.trim() ? value.trim() : null);

const tagOf = (value: unknown): string | null => (typeof value === "number" ? String(value) : textOf(value));

const categoryId = (value: unknown): CategoryId => (isCategoryId(value) ? value : "other");

const isCategoryId = (value: unknown): value is CategoryId =>
  typeof value === "string" && Object.hasOwn(CATEGORIES, value);

const starCount = (value: unknown): number | null =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
