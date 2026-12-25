import { useCallback, useEffect, useRef, useState } from "react";
import { DetailPanel } from "../components/detail-panel.tsx";
import { FilterChip } from "../components/filter-chip.tsx";
import { PillButton } from "../components/pill-button.tsx";
import { ProjectCard } from "../components/project-card.tsx";
import { SearchBox } from "../components/search-box.tsx";
import { categoryOf } from "../projects/categories.ts";
import {
  categoryCounts,
  type Filters,
  filterProjects,
  NO_FILTERS,
  selectProject,
  tagCounts,
} from "../projects/filter.ts";
import { type LoadedProjects, loadProjects } from "../projects/load-projects.ts";
import { openNote, openPage } from "../projects/open.ts";
import type { Project } from "../projects/project.ts";
import { syncAll } from "../projects/sync.ts";
import "./github-projects.css";

type Vault = { status: "loading" } | { status: "failed"; reason: string } | LoadedProjects;

/** Reads the notes now and again whenever the window regains focus, so edits made in Obsidian appear. */
function useVault(load: () => Promise<LoadedProjects>) {
  const [vault, setVault] = useState<Vault>({ status: "loading" });
  // Only the latest read may land; an older, slower one is dropped.
  const latest = useRef(0);
  const reload = useCallback(() => {
    const request = ++latest.current;
    load().then(
      (loaded) => request === latest.current && setVault(loaded),
      (error: unknown) => request === latest.current && setVault({ status: "failed", reason: String(error) }),
    );
  }, [load]);
  useEffect(() => {
    reload();
    window.addEventListener("focus", reload);
    return () => {
      latest.current += 1;
      window.removeEventListener("focus", reload);
    };
  }, [reload]);
  return { vault, reload };
}

type Sync = { status: "idle" | "running" } | { status: "done"; lines: string[] } | { status: "failed"; reason: string };

/** One run of "Sync all" and its outcome, kept until the next one. */
function useSync(run: () => Promise<string[]>, onEnd: () => void) {
  const [sync, setSync] = useState<Sync>({ status: "idle" });
  const start = () => {
    setSync({ status: "running" });
    run()
      .then(
        (lines) => setSync({ status: "done", lines }),
        (error: unknown) =>
          setSync({ status: "failed", reason: error instanceof Error ? error.message : String(error) }),
      )
      .finally(onEnd);
  };
  return { sync, start };
}

interface GithubProjectsProps {
  load?: () => Promise<LoadedProjects>;
  /** Resolves to the lines to show. */
  runSync?: () => Promise<string[]>;
}

export function GithubProjects({ load = loadProjects, runSync = syncAll }: GithubProjectsProps) {
  const { vault, reload } = useVault(load);
  const { sync, start } = useSync(runSync, reload);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selected, setSelected] = useState<string | null>(null);
  const [openFailure, setOpenFailure] = useState<string | null>(null);

  const open = (opening: Promise<void>) => {
    setOpenFailure(null);
    opening.catch((error: unknown) => setOpenFailure(String(error)));
  };

  return (
    <main className="github-projects">
      <search className="github-projects-toolbar">
        <SearchBox
          value={filters.query}
          onChange={(query) => setFilters({ ...filters, query })}
          placeholder="name, tag or overview"
        />
        <PillButton onClick={start} disabled={sync.status === "running"}>
          {sync.status === "running" ? "Syncing…" : "Sync all"}
        </PillButton>
      </search>
      <div role="status">
        {sync.status === "done" &&
          sync.lines.map((line) => (
            <p key={line} className="github-projects-notice">
              {line}
            </p>
          ))}
      </div>
      {sync.status === "failed" && (
        <p className="github-projects-notice" role="alert">
          Sync failed: {sync.reason}
        </p>
      )}
      {openFailure && (
        <p className="github-projects-notice" role="alert">
          Could not open: {openFailure}
        </p>
      )}
      {vault.status === "loading" && <p className="github-projects-notice">Loading notes…</p>}
      {vault.status === "failed" && (
        <p className="github-projects-notice" role="alert">
          {vault.reason}
        </p>
      )}
      {vault.status === "missing" && <p className="github-projects-notice">No vault folder at {vault.dir}</p>}
      {vault.status === "found" && vault.errors.length > 0 && (
        <p className="github-projects-notice" role="alert">
          Could not read {vault.errors.map(({ fileName, reason }) => `${fileName} (${reason})`).join(", ")}
        </p>
      )}
      {vault.status === "found" && vault.projects.length === 0 && (
        <p className="github-projects-notice">No project notes to show in {vault.dir}</p>
      )}
      {vault.status === "found" && vault.projects.length > 0 && (
        <Shelf
          projects={vault.projects}
          filters={filters}
          onFiltersChange={setFilters}
          selected={selected}
          onSelect={setSelected}
          onOpen={open}
        />
      )}
    </main>
  );
}

interface ShelfProps {
  projects: Project[];
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  selected: string | null;
  onSelect: (path: string) => void;
  onOpen: (opening: Promise<void>) => void;
}

/** The card grid beside the sticky sidebar of filters and detail. */
function Shelf({ projects, filters, onFiltersChange, selected, onSelect, onOpen }: ShelfProps) {
  const shown = filterProjects(projects, filters);
  const current = selectProject(shown, selected);
  const toggleTag = (tag: string) => onFiltersChange({ ...filters, tag: filters.tag === tag ? null : tag });
  const tags = tagCounts(projects, filters.tag);

  return (
    <div className="shelf">
      <div className="shelf-cards">
        {shown.map((project) => (
          <ProjectCard
            key={project.path}
            project={project}
            selected={project === current}
            onSelect={() => onSelect(project.path)}
          />
        ))}
      </div>
      <aside className="shelf-sidebar" ref={measureHeight}>
        <section className="shelf-filters" aria-label="Filters">
          <div>
            {categoryCounts(projects).map(({ category, count }) => (
              <FilterChip
                key={category}
                category={category}
                label={categoryOf(category).label}
                count={count}
                pressed={filters.category === category}
                onClick={() => onFiltersChange({ ...filters, category })}
              />
            ))}
          </div>
          {tags.length > 0 && (
            <div>
              {tags.map(({ tag, count }) => (
                <FilterChip
                  key={tag}
                  label={tag}
                  count={count}
                  pressed={filters.tag === tag}
                  onClick={() => toggleTag(tag)}
                />
              ))}
            </div>
          )}
        </section>
        {current ? (
          <DetailPanel
            project={current}
            activeTag={filters.tag}
            onTagClick={toggleTag}
            onOpen={() => onOpen(openPage(current.url))}
            onOpenNote={() => onOpen(openNote(current.path))}
          />
        ) : (
          <section className="shelf-no-match">
            <p>No project matches</p>
            <PillButton onClick={() => onFiltersChange(NO_FILTERS)}>Clear filters</PillButton>
          </section>
        )}
      </aside>
    </div>
  );
}

// The stylesheet needs the sidebar's height to keep the bottom of a tall one in view.
function measureHeight(sidebar: HTMLElement) {
  const observer = new ResizeObserver(() => sidebar.style.setProperty("--sidebar-height", `${sidebar.offsetHeight}px`));
  observer.observe(sidebar);
  return () => observer.disconnect();
}
