# research-hub

Desktop app and browser extension for a personal research collection kept as notes in an Obsidian vault.

"Research hub" runs on Windows and macOS. It shows the collected GitHub projects with search, category and tag
filters, and opens each one on GitHub or its note in Obsidian. Its "Sync all" button brings the notes up to date.

## Run

Needs Node 24, pnpm, Rust (stable) and the
[Tauri system prerequisites](https://v2.tauri.app/start/prerequisites/).

```sh
pnpm -C app install
pnpm -C app tauri dev
```

## Build and install

Builds are unsigned. Build on the system you install on.

```sh
pnpm -C app install
pnpm -C app tauri build
```

- Windows: run `app/src-tauri/target/release/bundle/nsis/Research hub_<version>_x64-setup.exe` (add `/S` for a
  silent install). It installs for the current user, without an admin prompt.
- Mac: copy `app/src-tauri/target/release/bundle/macos/Research hub.app` to `/Applications`.

The "macOS build" workflow (run by hand or by a release tag) checks that the Mac build still works.

## Sync all

The button runs `~/friday/bin/research-sync.mjs` and shows what happened:

- refreshes stars, license and last commit of every GitHub project note;
- turns saved posts that link a GitHub repo into notes, with the local model. When the model is not running, the posts
  stay saved and the refresh still happens (on a Mac there are no saved posts and no local model).
- leaves every other post for the `/research` skill.

It needs Node, the `gh` CLI signed in (`gh auth login`) and the `~/friday` checkout; set `FRIDAY_ROOT` to use another
checkout. A run can take many minutes.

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

The app only reads `~/vault/research/projects/*.md`. Set `VAULT_ROOT` to use another vault folder than `~/vault`. The
notes are written by the `/research` skill and by the sync script that "Sync all" runs; fix a category or tag in the
note itself.

"Open note" needs Obsidian to know the vault: choose "Open folder as vault" on the vault folder once.

## Development

`bash scripts/check.sh` runs all checks. Its browser tests need an installed Chrome; `CHROME` overrides the path.

Layout and commands: [AGENTS.md](AGENTS.md). How the parts meet: [docs/architecture.md](docs/architecture.md). Release
steps: [docs/release.md](docs/release.md).

## Licence

MIT, see [LICENSE](LICENSE).
