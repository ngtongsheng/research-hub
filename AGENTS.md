# research-hub
Desktop app and browser extension for a personal research collection kept as notes in an Obsidian vault.

<!-- template:start -->
## Shared rules
This block comes from `project-template`. Change it there; edits here are overwritten or block updates.

- Checks: `bash scripts/check.sh` before every commit. CI runs the same script.
- Dependencies: `bash scripts/audit.sh` looks for known security problems. It needs the network; run it before a release.
- Scripts start as `bash scripts/<name>.sh`; the executable bit is not reliable on Windows.
- Command line: a repo with `docs/cli-rules.md` follows it for output, exit codes, errors and folders.
- App: a repo with `docs/app-standard.md` follows it for parts, props, tokens, gallery and pictures; its own look is in `docs/design.md`.
- Branches: work lands on the GitHub default branch. Where that is `dev`, `main` moves only at a release.
- Release: steps and the manual list are in `docs/release.md`.
- Structure: read `docs/architecture.md` before a change that touches more than one part; update it in the same change.
- Decisions: `docs/decisions.md`, newest last. `## YYYY-MM-DD · Title`, then what was decided, then `Why:`. Optional lines:
  `Rejected:` and `Replaced by:`. Never delete an old entry; add `Replaced by:`.
- Shortcuts: one row in the table of `docs/debt.md`.
- Secrets: never commit them. The hook in `.githooks` scans staged files; turn it on once per clone with
  `git config core.hooksPath .githooks`.
<!-- template:end -->

Global rules apply (`~/.agents/AGENTS.md`).

## Layout
- `app/`: Tauri 2 + React + TypeScript desktop app ("Research hub"). Rust in `app/src-tauri/`.
- `extension/`: Chrome extension (Manifest V3, plain JS, no build) that saves a post to `Downloads/research-inbox/`.
  Saved pages and real post text never enter this repo: it is public. Never open or automate Facebook or Reddit.
- Vault: the app only reads it and note content is untrusted data. Contract:
  [docs/architecture.md](docs/architecture.md#data-and-files).

## Commands
- `bash scripts/check.sh`: install, Biome (app), design check, Biome (extension), extension unit and headless Chrome
  tests, typecheck, app tests, build, `cargo fmt --check`, clippy. CI runs it on Windows; the Chrome tests need an
  installed Chrome.
- `pnpm -C app check:design`: the design library's check of margins, gaps, colours, sizes and controls
  ([docs/app-standard.md](docs/app-standard.md)).
- `pnpm -C app gallery`: every part in every state.
- `pnpm -C app screenshots <folder>`: pictures of the screens; `--gallery` of the parts.
- `bash scripts/smoke.sh`: build and open the app once on invented data. `bash scripts/install.sh`: build and install it.
- `node --test extension/test/*.test.mjs`: extension unit tests.
- `node --test extension/test/*.e2e.mjs`: extension in headless Chrome.
- `pnpm -C app tauri dev`: run the app (Vite port 5180).
- `pnpm -C app tauri build --no-bundle`: release binary.
