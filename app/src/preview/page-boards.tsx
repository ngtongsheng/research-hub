// The whole page over sample notes, one of them unreadable in the second board.

import type { ComponentType } from "react";
import { App } from "../app.tsx";
import type { LoadedProjects } from "../projects/load-projects.ts";
import type { BoardName } from "./boards.ts";
import { PROJECTS } from "./sample-projects.ts";

const DIR = "C:/Users/you/vault/research/projects";

const loaded = (vault: LoadedProjects) => () => Promise.resolve(vault);

const ABOUT =
  "DeepSeek AI's open-source agent harness, run as dsh. Everything in it is a plugin, built on the Cordis framework, and it starts a local web UI. It is still a developer preview, and the authors warn that breaking changes will come.";

// As the design shows it: the selected project has a long description.
const filled = loaded({
  status: "found",
  dir: DIR,
  projects: [{ ...PROJECTS[0], about: ABOUT }, ...PROJECTS.slice(1)],
  errors: [],
});
const unreadable = loaded({
  status: "found",
  dir: DIR,
  projects: [],
  errors: [{ fileName: "broken-note.md", reason: "no frontmatter" }],
});

export const PAGE_BOARDS = {
  page: () => <App load={filled} />,
  "page-nothing-to-show": () => <App load={unreadable} />,
} satisfies Partial<Record<BoardName, ComponentType>>;
