// The whole page over sample notes: filled, with one unreadable note, and in the states of "Sync all".

import type { ComponentType } from "react";
import { GithubProjects } from "../pages/github-projects.tsx";
import type { LoadedProjects } from "../projects/load-projects.ts";
import { describeSync, type SyncResult } from "../projects/sync.ts";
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

const noVault = loaded({ status: "missing", dir: DIR });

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
  Array.from(board?.querySelectorAll("button") ?? [])
    .find((button) => button.textContent === "Sync all")
    ?.click();

const pressed = (runSync: () => Promise<SyncResult>) => () => (
  <div ref={pressSync}>
    <GithubProjects load={filled} runSync={runSync} />
  </div>
);

/** What a board shows once its notes are read and, where it presses "Sync all", the run got that far. */
export const PAGE_DRAWN: Record<BoardName, string> = {
  page: "main aside",
  "page-small": "main aside",
  "page-nothing-to-show": 'main [role="alert"]',
  "page-no-vault": "main button",
  "page-syncing": ':has(main aside) header button[aria-busy="true"]',
  "page-synced": 'main:has(aside) [role="alert"] p',
  "page-sync-failed": 'main:has(aside) [role="alert"]',
};

export const PAGE_BOARDS = {
  page: () => <GithubProjects load={filled} />,
  "page-small": () => <GithubProjects load={filled} />,
  "page-nothing-to-show": () => <GithubProjects load={unreadable} />,
  "page-no-vault": () => <GithubProjects load={noVault} />,
  "page-syncing": pressed(() => new Promise(() => {})),
  "page-synced": pressed(async () => describeSync(WITH_WAITING_POSTS)),
  "page-sync-failed": pressed(() =>
    Promise.reject(
      new Error(
        "script not found: C:/Users/you/a/folder/with/a/very/long/path/that/keeps/going/through/many/more/folders/than/one/line/can/hold/so/it/has/to/wrap/somewhere/in/the/middle/friday/bin/research-sync.mjs",
      ),
    ),
  ),
} satisfies Record<BoardName, ComponentType>;
