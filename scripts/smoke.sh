#!/usr/bin/env bash
# Builds the app as users get it and opens it once, on invented data. A release needs exit 0.
# This file belongs to the repo.
set -euo pipefail
cd "$(dirname "$0")/.."

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
home="$work/home"
mkdir "$home"
# A Windows program does not understand the paths of git-bash.
if command -v cygpath >/dev/null 2>&1; then home="$(cygpath -m "$home")"; fi

(
  cd "app"
  pnpm install --frozen-lockfile
  pnpm tauri build --no-bundle
)
target="${CARGO_TARGET_DIR:-app/src-tauri/target}"

# The app reads its notes below VAULT_ROOT: two invented ones, so the real vault is never opened.
export VAULT_ROOT="$home/vault"
notes="$home/vault/research/projects"
mkdir -p "$notes"

# note <name>: one invented project note.
note() {
  printf '%s\n' --- "url: https://github.com/example/$1" 'summary: "Invented for the smoke test."' \
    'category: dev-tools' 'tags: [smoke-test]' 'license: MIT' 'stars: 12' --- >"$notes/example-$1.md"
}
note smoke-note-one
note smoke-note-two

# A card shows the name of its note once the app has read it.
node app/scripts/smoke-window.mjs "$target/release/research-hub-app" smoke-note-two
