# research-hub

Desktop app and browser extension for a personal research collection kept as notes in an Obsidian vault.

"Research hub" runs on Windows and macOS. It shows the collected GitHub projects with search, category and tag
filters, and opens each one on GitHub or its note in Obsidian.

## Run

Needs Node 24, pnpm, Rust (stable) and the
[Tauri system prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm -C app install
pnpm -C app tauri dev
```

Checks: `bash scripts/check.sh`. Layout and commands: `AGENTS.md`.

## Build and install

Builds are unsigned. Build on the system you install on.

```sh
pnpm -C app install
pnpm -C app tauri build
```

- Windows: run `app/src-tauri/target/release/bundle/nsis/Research hub_<version>_x64-setup.exe` (add `/S` for a
  silent install). It installs for the current user, without an admin prompt.
- Mac: copy `app/src-tauri/target/release/bundle/macos/Research hub.app` to `/Applications`.

The "macOS build" workflow (run by hand) checks that the Mac build still works.

## Data

The app reads `~/vault/research/projects/*.md` and never writes to it. Set `VAULT_ROOT` to use another vault folder
than `~/vault`. The notes are written by the `/research` skill; fix a category or tag in the note itself.

"Open note" needs Obsidian to know the vault: choose "Open folder as vault" on the vault folder once.
