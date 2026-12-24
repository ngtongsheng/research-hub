// The project card and detail panel over sample notes.

import { type ComponentType, useState } from "react";
import { DetailPanel } from "../components/detail-panel.tsx";
import { ProjectCard } from "../components/project-card.tsx";
import type { Project } from "../projects/project.ts";
import type { BoardName } from "./boards.ts";
import { FIRECRAWL, LONG_NAME, MISSING_VALUES, NO_LICENSE, PROJECTS } from "./sample-projects.ts";

const nothing = () => {};

/** The page's three-column grid, with one card selected. */
function Cards({ projects, initial }: { projects: Project[]; initial: Project }) {
  const [selected, setSelected] = useState(initial.path);
  return (
    <div className="card-grid">
      {projects.map((project) => (
        <ProjectCard
          key={project.path}
          project={project}
          selected={project.path === selected}
          onSelect={() => setSelected(project.path)}
        />
      ))}
    </div>
  );
}

const ProjectCards = () => <Cards projects={PROJECTS} initial={PROJECTS[0]} />;

const CardEdgeCases = () => <Cards projects={[LONG_NAME, MISSING_VALUES, NO_LICENSE]} initial={LONG_NAME} />;

function DetailPanels() {
  const panels = [
    { project: FIRECRAWL, activeTag: "mcp" },
    { project: LONG_NAME, activeTag: null },
    { project: MISSING_VALUES, activeTag: null },
  ];
  return (
    <div className="detail-row">
      {panels.map(({ project, activeTag }) => (
        <DetailPanel
          key={project.path}
          project={project}
          activeTag={activeTag}
          onTagClick={nothing}
          onOpen={nothing}
          onOpenNote={nothing}
        />
      ))}
    </div>
  );
}

export const PROJECT_BOARDS = {
  "project-cards": ProjectCards,
  "project-card-edge-cases": CardEdgeCases,
  "detail-panel": DetailPanels,
} satisfies Partial<Record<BoardName, ComponentType>>;
