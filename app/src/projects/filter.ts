// The page's filter rules, as in the approved design's script.

import { CATEGORIES, CATEGORY_IDS, type CategoryChoice } from "../design/categories.ts";
import type { Project } from "./project.ts";

export type Filters = { query: string; category: CategoryChoice; tag: string | null };

export const NO_FILTERS: Filters = { query: "", category: "all", tag: null };

export function filterProjects(projects: Project[], { query, category, tag }: Filters): Project[] {
  const wanted = query.trim().toLowerCase();
  return projects.filter(
    (project) =>
      (category === "all" || project.category === category) &&
      (tag === null || project.tags.includes(tag)) &&
      searchText(project).includes(wanted),
  );
}

const searchText = ({ owner, name, summary, category, tags }: Project) =>
  [owner, name, summary, category, CATEGORIES[category].label, ...tags].join(" ").toLowerCase();

/** "all", then every category that has a project. */
export function categoryCounts(projects: Project[]): { category: CategoryChoice; count: number }[] {
  const used = CATEGORY_IDS.map((category) => ({
    category,
    count: projects.filter((project) => project.category === category).length,
  })).filter(({ count }) => count > 0);
  return [{ category: "all", count: projects.length }, ...used];
}

/** Tags that more than one project uses, plus the active one so it can always be cleared. */
export function tagCounts(projects: Project[], activeTag: string | null): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const tag of new Set(project.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts].filter(([tag, count]) => count > 1 || tag === activeTag).map(([tag, count]) => ({ tag, count }));
}

export const selectProject = (shown: Project[], selectedPath: string | null): Project | undefined =>
  shown.find((project) => project.path === selectedPath) ?? shown[0];
