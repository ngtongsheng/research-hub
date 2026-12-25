#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

pnpm --dir app install --frozen-lockfile
pnpm --dir app check
pnpm --dir app check:design
pnpm --dir app exec biome check --config-path=. ../extension
node --test extension/test/*.test.mjs
node --test extension/test/*.e2e.mjs # needs an installed Chrome; CHROME overrides the path
pnpm --dir app typecheck
pnpm --dir app test
pnpm --dir app build

# After the build: Tauri's macros read app/dist.
cargo fmt --manifest-path app/src-tauri/Cargo.toml --check
cargo clippy --manifest-path app/src-tauri/Cargo.toml --all-targets -- -D warnings
