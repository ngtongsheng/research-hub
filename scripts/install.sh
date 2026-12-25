#!/usr/bin/env bash
# Builds the app from this checkout and installs it for this user. Run it again to update.
# This file belongs to the repo.
set -euo pipefail
cd "$(dirname "$0")/.."

# The name of the built program, without .exe, as Task Manager or Activity Monitor shows it.
program="research-hub-app"

need() {
  command -v "$1" >/dev/null 2>&1 && return
  echo "$1 is missing. Install it: $2" >&2
  exit 1
}

fail() {
  echo "$*" >&2
  exit 1
}

case "$(uname -s)" in
MINGW* | MSYS* | CYGWIN*) system=windows ;;
Darwin) system=mac ;;
*) fail "scripts/install.sh installs on Windows and macOS only." ;;
esac

# An installer ends a running app without asking, so it is the user who closes it.
refuse_running() {
  local list got=0
  if [ "$system" = windows ]; then
    list="$(tasklist //FI "IMAGENAME eq $program.exe" //FO CSV //NH)"
    # A match is a quoted line; without one tasklist prints a note.
    grep -q '^"' <<<"$list" || return 0
  else
    pgrep -f "/Contents/MacOS/$program( |\$)" >/dev/null || got=$?
    [ "$got" -eq 1 ] && return
    [ "$got" -eq 0 ] || fail "pgrep failed: cannot tell whether $program is running."
  fi
  fail "$program is running. Close it, then run this again."
}
refuse_running

need pnpm "mise install"
need cargo "https://rustup.rs"
bundle="${CARGO_TARGET_DIR:-app/src-tauri/target}/release/bundle"
# An older build must not be picked up.
rm -rf "$bundle/nsis" "$bundle/macos"
(
  cd "app"
  pnpm install --frozen-lockfile
  pnpm tauri build
)
# It may have been started during the build.
refuse_running

if [ "$system" = windows ]; then
  made=("$bundle"/nsis/*-setup.exe)
  if [ ! -f "${made[0]}" ] || [ -n "${made[1]:-}" ]; then
    fail "Expected one installer in $bundle/nsis."
  fi
  # git-bash would turn /S into a path.
  MSYS_NO_PATHCONV=1 "${made[0]}" /S || fail "The installer failed with exit code $?."
  echo "installed: ${made[0]}"
else
  made=("$bundle"/macos/*.app)
  if [ ! -d "${made[0]}" ] || [ -n "${made[1]:-}" ]; then
    fail "Expected one app in $bundle/macos."
  fi
  installed="/Applications/$(basename "${made[0]}")"
  # Copying over the old one would keep files that the new one no longer has.
  rm -rf "$installed"
  cp -R "${made[0]}" /Applications/
  echo "installed: $installed"
fi
