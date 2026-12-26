import {
  AppShell,
  Button,
  Card,
  EmptyArea,
  Grid,
  Message,
  Paragraph,
  Stack,
  TextField,
  type WindowActions,
} from "@ngtongsheng/design-system";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useCallback, useEffect, useRef, useState } from "react";
import mark from "../../src-tauri/icons/icon.svg";
import { DetailPanel } from "../components/detail-panel.tsx";
import { FilterBox } from "../components/filter-box.tsx";
import { ProjectCard } from "../design/project-card.tsx";
import { categoryOf } from "../projects/categories.ts";
import { type Filters, filterProjects, NO_FILTERS, selectProject } from "../projects/filter.ts";
import { formatStars } from "../projects/format-stars.ts";
import { type LoadedProjects, loadProjects } from "../projects/load-projects.ts";
import { openNote, openPage } from "../projects/open.ts";
import type { Project } from "../projects/project.ts";
import { type SyncResult, syncAll } from "../projects/sync.ts";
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

type Sync = { status: "idle" | "running" } | ({ status: "done" } & SyncResult) | { status: "failed"; reason: string };

/** One run of "Sync all" and its outcome, kept until it is closed or the next one. */
function useSync(run: () => Promise<SyncResult>, onEnd: () => void) {
  const [sync, setSync] = useState<Sync>({ status: "idle" });
  const start = () => {
    setSync({ status: "running" });
    run()
      .then(
        (result) => setSync({ status: "done", ...result }),
        (error: unknown) =>
          setSync({ status: "failed", reason: error instanceof Error ? error.message : String(error) }),
      )
      .finally(onEnd);
  };
  const dismiss = () => setSync({ status: "idle" });
  return { sync, start, dismiss };
}

const CloseButton = ({ onClick }: { onClick: () => void }) => (
  <Button label="Close" tone="white" size="small" onClick={onClick} />
);

interface GithubProjectsProps {
  load?: () => Promise<LoadedProjects>;
  /** Resolves to what to show. */
  runSync?: () => Promise<SyncResult>;
}

export function GithubProjects({ load = loadProjects, runSync = syncAll }: GithubProjectsProps) {
  const { vault, reload } = useVault(load);
  const { sync, start, dismiss } = useSync(runSync, reload);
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
        <TextField
          size="small"
          icon="search"
          label="Search"
          placeholder="Search projects"
          value={filters.query}
          onChange={(event) => setFilters({ ...filters, query: event.target.value })}
        />
      </search>
      <Button size="small" label="Sync all" busy={sync.status === "running"} onClick={start} />
    </>
  );

  return (
    <AppShell
      name="Research hub"
      logo={<img src={mark} width={32} height={32} alt="" />}
      windowActions={windowActions}
      tools={tools}
    >
      <Stack gap={16} className="github-projects">
        <Stack gap={8} className="github-projects-status" role="status">
          {sync.status === "done" && !sync.hasFailures && (
            <Message tone="done" title={sync.title} lines={sync.lines} announce={false}>
              <CloseButton onClick={dismiss} />
            </Message>
          )}
        </Stack>
        {sync.status === "done" && sync.hasFailures && (
          <Message tone="failed" title={sync.title} lines={sync.lines}>
            <CloseButton onClick={dismiss} />
          </Message>
        )}
        {sync.status === "failed" && (
          <Message tone="failed" title="Sync failed" lines={[sync.reason]}>
            <CloseButton onClick={dismiss} />
          </Message>
        )}
        {openFailure && (
          <Message tone="failed" title="Could not open" lines={[openFailure]}>
            <CloseButton onClick={() => setOpenFailure(null)} />
          </Message>
        )}
        {vault.status === "failed" && <Message tone="failed" title="Could not read" lines={[vault.reason]} />}
        {vault.status === "found" && vault.errors.length > 0 && (
          <Message
            tone="failed"
            title="Could not read"
            lines={vault.errors.map(({ fileName, reason }) => `${fileName} (${reason})`)}
          />
        )}
        {vault.status === "loading" && <EmptyArea title="Loading notes…" />}
        {vault.status === "missing" && (
          <EmptyArea
            title="No vault folder"
            hint={vault.dir}
            action={
              <>
                <Button label="Try again" tone="quiet" onClick={reload} />
                <Paragraph>Set VAULT_ROOT to use another folder.</Paragraph>
              </>
            }
          />
        )}
        {vault.status === "found" && vault.projects.length === 0 && (
          <EmptyArea
            title="No project notes to show in"
            hint={vault.dir}
            action={<Button label="Sync all" tone="quiet" busy={sync.status === "running"} onClick={start} />}
          />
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
          <Stack gap={16}>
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
              <Card>
                <EmptyArea
                  title="No project matches"
                  action={<Button label="Clear filters" tone="white" onClick={() => onFiltersChange(NO_FILTERS)} />}
                />
              </Card>
            )}
          </Stack>
        </aside>
      </Stack>
    </div>
  );
}
