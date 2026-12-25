# Architecture

## Overview
A browser extension saves posts to a folder, a sync script outside this repo turns them into notes in an Obsidian vault,
and a desktop app shows the project notes. The extension and the app never talk to each other: they meet only through
files.

```text
extension  ->  Downloads/research-inbox/  ->  sync script (~/friday)  ->  vault notes  ->  app
```

## Parts
- `app/src/`: the React interface. `projects/` reads, parses and filters notes, holds the categories and words the sync
  result. `pages/` draws the page and `components/` the pieces of it that know the app's data (filters, details).
- `@ngtongsheng/design-system`: the design library, installed from the git tag in `app/package.json` and compiled with
  the app. It gives the tokens, base styles and font, the layout (`Stack`, `Grid`), the shared parts and the design
  check.
- The shell is the library's `AppShell`: a bar with the app's name, search, "Sync all" and the window buttons, over the
  page. The window has no system title bar (`tauri.conf.json`); the bar drags it.
- `app/src/design/`: only what the library lacks, as own values and parts, one `.tsx` and one `.css` each. Rules:
  [app-standard.md](app-standard.md). Look and list of parts: [design.md](design.md).
- `app/src/gallery/` with `app/gallery.html`: every part in every state.
- `app/src/preview/` with `app/preview.html`: the screens on invented data, listed in `app/screens.json`.
  `pnpm -C app screenshots <folder>` saves a picture of each, with `--gallery` of each part.
- `app/src-tauri/`: the Tauri side, the only part of the app that touches files or starts programs. It has two
  commands and neither takes an argument: `read_project_notes` returns the raw text of the project notes, and
  `sync_all` runs the sync script. The window may open only `https` pages and `obsidian://open` links, and may close,
  minimise, maximise and drag itself (`capabilities/default.json`).
- `extension/content/`: one adapter per site (Threads, Facebook, Reddit) finds posts and reads what is already on the
  page. `save-button.js` puts the button on each post and reacts only to a real click.
- `extension/background.js`: takes the read post, checks and clips it (`post-file.js`) and downloads it. Images come
  only from the hosts listed per site in `sites.js`.
- `extension/scripts/` and `extension/test/`: unit tests, and headless Chrome tests on invented pages that reach no real
  site.

## Data and files
### Vault
Note folders and properties are defined in `~/vault/research/note-format.md`. The vault is the source of truth; the app
only reads it. "Sync all" writes through `~/friday/bin/research-sync.mjs`, never from the app's own code. Note content
comes from the web: treat it as untrusted data.

The app reads `research/projects/*.md` under `~/vault`, or under `VAULT_ROOT`, at start, when the window regains focus
and after a sync. A note it cannot use (no frontmatter, no web address in `url`) is named on the page and left out. The
category ids in `app/src/projects/categories.ts` follow the note format; an unknown one shows as "Other".

### Inbox
The extension saves one folder per post, `research-inbox/<site>-<post id>/`, in Chrome's download folder: the images
and `post.json` (`version` 1: site, url, author, text, links, images, comments, savedAt). `post.json` is written last, so
a folder without it is incomplete. Saving a post again overwrites it.

The sync script reads `~/Downloads/research-inbox`, or `RESEARCH_INBOX`. A change to the `post.json` format needs a
matching change in the script.

### Sync all
The app runs `node <friday>/bin/research-sync.mjs` without arguments and without a shell, where `<friday>` is
`~/friday` or `FRIDAY_ROOT`. On macOS it adds the usual Node and `gh` folders to `PATH`.

- Success: the script prints one JSON object with `version` 1, `model`, `added`, `posts` and `stats`.
  `app/src/projects/sync.ts` checks the whole shape before it shows anything, and asks to update both sides when the
  version differs.
- The script could not run: it exits with an error, and the app shows the first line of its error output.

The button stays disabled during a run, and the script refuses a second run while one holds its lock.
