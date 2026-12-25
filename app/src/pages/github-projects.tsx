import { AppShell, Grid, Stack, type WindowActions } from "@ngtongsheng/design-system";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useCallback, useEffect, useRef, useState } from "react";
import { DetailPanel } from "../components/detail-panel.tsx";
import { FilterBox } from "../components/filter-box.tsx";
import { Button } from "../design/button.tsx";
import { Card } from "../design/card.tsx";
import { EmptyArea } from "../design/empty-area.tsx";
import { Notice } from "../design/notice.tsx";
import { ProjectCard } from "../design/project-card.tsx";
import { SearchField } from "../design/search-field.tsx";
import { categoryOf } from "../projects/categories.ts";
import { type Filters, filterProjects, NO_FILTERS, selectProject } from "../projects/filter.ts";
import { formatStars } from "../projects/format-stars.ts";
import { type LoadedProjects, loadProjects } from "../projects/load-projects.ts";
import { openNote, openPage } from "../projects/open.ts";
import type { Project } from "../projects/project.ts";
import { syncAll } from "../projects/sync.ts";
import "./github-projects.css";

const windowActions: WindowActions = {
  minimise: () => getCurrentWindow().minimize(),
  maximise: () => getCurrentWindow().toggleMaximize(),
  close: () => getCurrentWindow().close(),
};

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

  const tools = (
    <>
      <search className="github-projects-search">
        <SearchField
          label="Search"
          value={filters.query}
          onChange={(query) => setFilters({ ...filters, query })}
          placeholder="name, tag or overview"
        />
      </search>
      <div className="github-projects-sync">
        <Button onClick={start} disabled={sync.status === "running"}>
          {sync.status === "running" ? "Syncing…" : "Sync all"}
        </Button>
      </div>
    </>
  );

  return (
    <AppShell name="Research hub" windowActions={windowActions} tools={tools}>
      <Stack gap={16} className="github-projects">
        <Stack gap={8} className="github-projects-status" role="status">
          {sync.status === "done" &&
            sync.lines.map((line) => (
              <Notice key={line} tone="done">
                {line}
              </Notice>
            ))}
        </Stack>
        {sync.status === "failed" && <Notice tone="error">Sync failed: {sync.reason}</Notice>}
        {openFailure && <Notice tone="error">Could not open: {openFailure}</Notice>}
        {vault.status === "loading" && <Notice>Loading notes…</Notice>}
        {vault.status === "failed" && <Notice tone="error">{vault.reason}</Notice>}
        {vault.status === "missing" && <Notice>No vault folder at {vault.dir}</Notice>}
        {vault.status === "found" && vault.errors.length > 0 && (
          <Notice tone="error">
            Could not read {vault.errors.map(({ fileName, reason }) => `${fileName} (${reason})`).join(", ")}
          </Notice>
        )}
        {vault.status === "found" && vault.projects.length === 0 && (
          <Notice>No project notes to show in {vault.dir}</Notice>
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
      </Stack>
    </AppShell>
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

/** The card grid beside the sidebar of filters and detail; each scrolls by itself. */
function Shelf({ projects, filters, onFiltersChange, selected, onSelect, onOpen }: ShelfProps) {
  const shown = filterProjects(projects, filters);
  const current = selectProject(shown, selected);
  const toggleTag = (tag: string) => onFiltersChange({ ...filters, tag: filters.tag === tag ? null : tag });

  return (
    <div className="shelf">
      <Stack direction="row" gap={8} className="shelf-row">
        <div className="shelf-cards">
          <Grid min={240} gap={8}>
            {shown.map((project) => {
              const { label, tone, icon } = categoryOf(project.category);
              return (
                <ProjectCard
                  key={project.path}
                  name={project.name}
                  summary={project.summary}
                  tone={tone}
                  icon={icon}
                  iconLabel={label}
                  stars={project.stars === null ? undefined : formatStars(project.stars)}
                  tags={project.tags}
                  selected={project === current}
                  onPick={() => onSelect(project.path)}
                />
              );
            })}
          </Grid>
        </div>
        <aside className="shelf-sidebar">
          <Stack gap={8}>
            <FilterBox projects={projects} filters={filters} onFiltersChange={onFiltersChange} onTagClick={toggleTag} />
            {current ? (
              <DetailPanel
                project={current}
                activeTag={filters.tag}
                onTagClick={toggleTag}
                onOpen={() => onOpen(openPage(current.url))}
                onOpenNote={() => onOpen(openNote(current.path))}
              />
            ) : (
              <Card tone="surface">
                <EmptyArea
                  title="No project matches"
                  action={<Button onClick={() => onFiltersChange(NO_FILTERS)}>Clear filters</Button>}
                />
              </Card>
            )}
          </Stack>
        </aside>
      </Stack>
    </div>
  );
}
