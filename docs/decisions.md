# Decisions
Newest last: `## YYYY-MM-DD · Title`, what was decided, `Why:`, and if useful `Rejected:` or `Replaced by:`.

## 2026-12-23 · The extension is plain JavaScript without a build
Manifest V3, no build step, no dependency, for Chrome on Windows.

Why: not recorded

## 2026-12-23 · Saving happens only on a click
The extension never scrolls, clicks or expands anything on its own and calls no server. It saves only what is on the
page. Agents never open, fetch or automate Facebook or Reddit.

Why: the terms of the sites.

Rejected: automated collection.

## 2026-12-24 · App and extension here, research scripts in `~/friday`
This repo holds the desktop app in `app/` and the extension in `extension/`. The scripts that write notes stay in
`~/friday`.

Why: one design system and CI for the app; the scripts stay next to the vault contract.

Rejected: the code inside `~/friday`.

## 2026-12-24 · Public repository
No personal data, saved pages or real post text enter this repo.

Why: public repositories get free GitHub Actions.

Rejected: a private repository.

## 2026-12-24 · Tauri, React and TypeScript for the app
Tauri 2, React, TypeScript, Vite, Biome and Vitest.

Why: the same stack as another app of the maintainer, so patterns can be copied.

Rejected: Electron; a web page.

## 2026-12-24 · The app runs on Windows and macOS
Saving posts and the local model are Windows only.

Why: the vault is synced to both systems.

Rejected: Windows only.

## 2026-12-24 · Own small design system
CSS-variable tokens, own small React components and a `preview.html` gallery.

Why: a real design system with reusable components was wanted.

Rejected: Tailwind with shadcn; Storybook.

Replaced by: 2026-12-25 · The app follows the app standard of `project-template`.

## 2026-12-24 · The app only reads the vault
Category and tags are fixed in the note itself, through "Open note".

Why: the vault is the source of truth.

Rejected: editing in the app; an own database.

## 2026-12-24 · The extension asks only for `downloads`
Besides it there are only the content script matches for the three sites. Images are downloaded from each site's own
image hosts.

Why: least access; a page cannot make the extension fetch any address it likes.

Rejected: `host_permissions` with `fetch`; `<all_urls>`.

## 2026-12-24 · Test pages are invented
Fixtures are written by hand with invented text and names. Saved real pages are read from outside the repo.

Why: the repo is public.

Rejected: trimmed or anonymised real pages as fixtures.

## 2026-12-24 · Browser tests drive the installed Chrome
Headless, over `--remote-debugging-pipe`, loading the extension with `Extensions.loadUnpacked`.

Why: Chrome 137 removed `--load-extension`; this way needs no dependency and no contact with the real sites.

Rejected: Puppeteer; Playwright; opening the sites.

## 2026-12-24 · "Sync all" is a script the app runs
The work is in `~/friday/bin/research-sync.mjs`; the app starts it with fixed arguments and no shell.

Why: it reuses the URL and duplicate checks there and also runs without the app.

Rejected: the logic in Rust.

## 2026-12-25 · CI runs the full check on Windows
The CI job runs `bash scripts/check.sh` on Windows. The macOS build is a separate workflow.

Why: the full check needs a WebView and Chrome, and both are there.

Rejected: Linux without clippy.

## 2026-12-25 · macOS builds only for release tags or by hand
Why: macOS minutes cost more than Linux ones.

## 2026-12-25 · No published builds
No GitHub downloads, changelog, security or contributing notes.

Why: this is a personal tool.

Rejected: a full release process.

## 2026-12-25 · The app follows the app standard of `project-template`
Parts in `app/src/design/`, a gallery of every part in every state, screens on invented data and a design check in
`scripts/check.sh`. Rules in `docs/app-standard.md`; the look stays this app's own, in `docs/design.md`. Still no
CSS framework and no Storybook.

Why: the same part names, props and token names in every app of the maintainer.

Rejected: a shared component package.

Replaced by: 2026-12-25 · The app is built from the design library.

## 2026-12-25 · The app is built from the design library
Tokens, shared parts, the window shell and the design check come from `@ngtongsheng/design-system`. Only parts for this
app's own jobs stay in `app/src/design/`, and the ten category colours stay this app's own. Light only.

Why: the maintainer's apps share one approved look, and a shared part is fixed in one place.

Rejected: the same parts copied into every app.

## 2026-12-26 · The app icon follows the shared logo system
The icon is the "Shelf" drawing of the logo system that the maintainer's apps share. `app/src-tauri/icons/icon.svg` is
the source; the other files there come from it with `tauri icon`.

Why: one logo system gives these apps one look, and one source file keeps every size the same drawing.

## 2026-12-26 · The app takes over more of the design library
The app is on library `v0.6.0`. Its own copies of `Heading`, `Paragraph` and `EmptyArea` are dropped for the
library's, and both columns of the page scroll in the library's `ScrollArea`. A release on GitHub holds notes and no
files, so "No published builds" stands.

Why: a part the library has is fixed in one place. The notes of a release say which checks were skipped.

Rejected: own copies under other names; the browser's scroll bar; an installer attached to a release.
