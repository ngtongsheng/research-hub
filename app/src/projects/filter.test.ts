import { describe, expect, it } from "vitest";
import { categoryCounts, filterProjects, NO_FILTERS, selectProject, tagCounts } from "./filter.ts";
import { toProject } from "./project.ts";

const project = (repo: string, category: string, tags: string[], summary = "") =>
  toProject(`${repo}.md`, { url: `https://github.com/${repo}`, category, tags, summary }, "");

const firecrawl = project("firecrawl/firecrawl", "dev-tools", ["scraping", "mcp"], "Clean Markdown for agents");
const orca = project("stablyai/orca", "coding-agents", ["multi-agent", "desktop"], "Runs a fleet");
const graphify = project("Graphify-Labs/graphify", "mcp-and-skills", ["mcp", "search"], "A knowledge graph");
const all = [firecrawl, orca, graphify];

describe("filterProjects", () => {
  it("shows everything without filters", () => {
    expect(filterProjects(all, NO_FILTERS)).toEqual(all);
  });

  it.each([
    ["owner", "STABLYAI", [orca]],
    ["name", "  crawl ", [firecrawl]],
    ["summary", "knowledge", [graphify]],
    ["category id", "dev-tools", [firecrawl]],
    ["category label", "coding agents", [orca]],
    ["tag", "desktop", [orca]],
    ["nothing", "kubernetes", []],
  ])("searches by %s", (_field, query, shown) => {
    expect(filterProjects(all, { ...NO_FILTERS, query })).toEqual(shown);
  });

  it("combines search, category and tag", () => {
    expect(filterProjects(all, { ...NO_FILTERS, tag: "mcp" })).toEqual([firecrawl, graphify]);
    expect(filterProjects(all, { query: "", category: "dev-tools", tag: "mcp" })).toEqual([firecrawl]);
    expect(filterProjects(all, { query: "graph", category: "dev-tools", tag: "mcp" })).toEqual([]);
  });
});

describe("categoryCounts", () => {
  it("lists all first, then only categories with projects, in the fixed order", () => {
    expect(categoryCounts([...all, project("a/b", "dev-tools", [])])).toEqual([
      { category: "all", count: 4 },
      { category: "coding-agents", count: 1 },
      { category: "mcp-and-skills", count: 1 },
      { category: "dev-tools", count: 2 },
    ]);
  });
});

describe("tagCounts", () => {
  it("lists tags used by more than one project", () => {
    expect(tagCounts(all, null)).toEqual([{ tag: "mcp", count: 2 }]);
  });

  it("keeps the active tag, however rare", () => {
    expect(tagCounts(all, "desktop")).toEqual([
      { tag: "mcp", count: 2 },
      { tag: "desktop", count: 1 },
    ]);
  });

  it("counts a tag once per project", () => {
    expect(tagCounts([project("a/b", "other", ["x", "x"])], null)).toEqual([]);
  });
});

describe("selectProject", () => {
  it("keeps the selection while it is shown", () => {
    expect(selectProject(all, orca.path)).toBe(orca);
  });

  it("falls back to the first shown project", () => {
    expect(selectProject([firecrawl, graphify], orca.path)).toBe(firecrawl);
    expect(selectProject(all, null)).toBe(firecrawl);
    expect(selectProject([], orca.path)).toBeUndefined();
  });
});
