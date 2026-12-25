# Debt
One row per shortcut taken on purpose.

| What | Why | When to fix |
|---|---|---|
| The Tauri side has no Rust tests; `scripts/check.sh` runs no `cargo test` | not recorded | When Rust gets logic beyond reading files and starting the script |
| Own parts repeat what the design library does not export or offer: drawing an `IconSlot`, the movement of a pressable card, a chip | The library has no export or part for them | When a library release has them |
| Quoted Threads posts and Facebook shares are tested on invented pages only; group posts, crossposts and the `*.cdninstagram.com` image host are untested | The saved sample pages did not hold them | When a save on one of them misses text or images |
