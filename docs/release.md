# Release

## Commands
Run them in this order. Stop at the first one that fails.

1. Version: set the same number in `app/src-tauri/tauri.conf.json`, `app/package.json`, `app/src-tauri/Cargo.toml` and
   `extension/manifest.json`, then run `cargo update --workspace --manifest-path app/src-tauri/Cargo.toml` for
   `Cargo.lock`.
2. Commit and push the version.
3. Checks: `bash scripts/check.sh` and `bash scripts/audit.sh`.
4. Smoke test: `bash scripts/smoke.sh`.
5. Manual list below, when the change touches one of its checks.
6. Tag: merge `dev` into `main`, push, then `git tag -a v1.2.3 -m "v1.2.3" origin/main` and `git push origin v1.2.3`.
7. GitHub release: `gh release create v1.2.3 --verify-tag --title v1.2.3 --notes "..."`, with no files. The notes name
   the manual checks that were skipped, and say `Mac: pending, not tested` when that is so.
8. Install: nothing is published. On each computer, check out the tag, run `bash scripts/install.sh`, and reload the
   extension as in [Browser extension](../README.md#browser-extension).

A pushed tag is never moved or reused; a fix gets the next patch version.

## Manual list
At most 10 checks that need ears, eyes or hardware. A release waits for them only when the change touches one. A person
does them.

1. Threads: a post has the save button, and one click saves `post.json` and its images.
2. Facebook: the same.
3. Reddit: the same.
4. "Open note" in the installed app opens that note in Obsidian.
5. The main button of a project opens its page in the browser.
6. "Sync all" in the installed app shows a result and opens no console window.
7. Mac: the app started from Finder can run "Sync all".
8. Windows and Mac: the window drags by its top bar, and Minimise, Maximise and Close work.
