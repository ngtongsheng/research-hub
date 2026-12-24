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

## Browser extension

`extension/` puts a save button on posts in Threads, Facebook and Reddit (www addresses, Chrome 140 or later). A click
saves the post to `Downloads/research-inbox/<site>-<post id>/`: `post.json` with text, author, permalink, links and the
comments on screen, and the images next to it. It saves only what is already loaded: text behind "See more" and
comments you have not opened stay out. It sends nothing anywhere and asks only for the `downloads` permission.

Install:

1. Open `chrome://extensions`, turn on Developer mode, choose "Load unpacked" and pick the `extension` folder.
2. In Chrome's download settings, turn off "Ask where to save each file before downloading".
3. After an update of this repo, press the reload arrow on the extension's card, then reload open tabs.

In the Facebook feed a post's own address is not in the page, so the address of its photo or video is saved, or none. Open
the post first when you need the exact link.

When a site changes and buttons or fields go missing: save a feed page and an opened post as "Webpage, Complete" into a
folder outside this repo, then run

```sh
node extension/scripts/verify-samples.mjs <folder>
```

It prints how many posts have a button, text, author and so on, without contacting the sites. `--show` also prints the
extracted text. Fix the site's file in `extension/content/adapters/` and its invented page in `extension/test/fixtures/`.
Saved pages are private: never add them to this repo.

## Data

The app reads `~/vault/research/projects/*.md` and never writes to it. Set `VAULT_ROOT` to use another vault folder
than `~/vault`. The notes are written by the `/research` skill; fix a category or tag in the note itself.

"Open note" needs Obsidian to know the vault: choose "Open folder as vault" on the vault folder once.
