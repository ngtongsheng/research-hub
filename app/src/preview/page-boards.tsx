// The whole page over sample notes: filled, with one unreadable note, and in the states of "Sync all".

import type { ComponentType } from "react";
import { App } from "../app.tsx";
import type { LoadedProjects } from "../projects/load-projects.ts";
import { describeSync } from "../projects/sync.ts";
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

const WITH_WAITING_POSTS = JSON.stringify({
  version: 1,
  model: "unavailable",
  added: [],
  posts: { done: 0, waiting: 3, left: [{ folder: "threads-sample", reason: "no GitHub link" }], failed: [] },
  stats: {
    updated: 2,
    unchanged: 9,
    failed: [
      { file: "a-rather-long-organisation-name-an-extremely-long-project-name.md", reason: "repo not found" },
      { file: "someone-odds-and-ends.md", reason: "the note could not be read or written" },
      { file: "tangency-labs-solidcraft.md", reason: "GitHub did not answer" },
    ],
  },
});

// A screenshot cannot click, so these boards press "Sync all" themselves.
const pressSync = (board: HTMLDivElement | null) =>
  board?.querySelector<HTMLButtonElement>(".github-projects-toolbar > .pill-button > button")?.click();

const pressed = (runSync: () => Promise<string[]>) => () => (
  <div ref={pressSync}>
    <App load={filled} runSync={runSync} />
  </div>
);

/** What a page board shows once its notes are read and, where it presses "Sync all", the run got that far. */
export const PAGE_DRAWN: Partial<Record<BoardName, string>> = {
  page: ".app aside",
  "page-nothing-to-show": '.app [role="alert"]',
  "page-syncing": ".app:has(aside) search button:disabled",
  "page-synced": '.app:has(aside) [role="status"] p',
  "page-sync-failed": '.app:has(aside) [role="alert"]',
};

export const PAGE_BOARDS = {
  page: () => <App load={filled} />,
  "page-nothing-to-show": () => <App load={unreadable} />,
  "page-syncing": pressed(() => new Promise(() => {})),
  "page-synced": pressed(async () => describeSync(WITH_WAITING_POSTS)),
  "page-sync-failed": pressed(() =>
    Promise.reject(
      new Error(
        "script not found: C:/Users/you/a/folder/with/a/very/long/path/that/keeps/going/through/many/more/folders/than/one/line/can/hold/so/it/has/to/wrap/somewhere/in/the/middle/friday/bin/research-sync.mjs",
      ),
    ),
  ),
} satisfies Partial<Record<BoardName, ComponentType>>;
