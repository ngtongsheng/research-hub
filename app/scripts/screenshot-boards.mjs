// One 1440 px wide PNG per gallery board of preview.html. Usage: pnpm screenshot <out dir>.
// CHROME overrides the browser.

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createServer } from "vite";
import { BOARDS } from "../src/preview/boards.ts";

const DEFAULT_CHROME = {
  win32: join(process.env.PROGRAMFILES ?? "C:/Program Files", "Google/Chrome/Application/chrome.exe"),
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
};
const chrome = process.env.CHROME ?? DEFAULT_CHROME[process.platform] ?? "google-chrome";

const [dir] = process.argv.slice(2);
if (!dir) throw new Error("usage: pnpm screenshot <out dir>");
// pnpm runs the script in app/; a relative folder means the caller's.
const out = resolve(process.env.INIT_CWD ?? ".", dir);
await mkdir(out, { recursive: true });

const server = await createServer({
  root: fileURLToPath(new URL("..", import.meta.url)),
  logLevel: "warn",
  // Not the app's dev port, which may be in use.
  server: { port: 5199 },
});
const profile = await mkdtemp(join(tmpdir(), "research-hub-gallery-"));

try {
  await server.listen();
  for (const [name, height] of Object.entries(BOARDS)) {
    const picture = join(out, `${name}.png`);
    await rm(picture, { force: true });
    // Headless Chrome now and then exits non-zero after doing its work, so what it wrote decides, not its status.
    const failure = await promisify(execFile)(
      chrome,
      [
        "--headless",
        `--user-data-dir=${profile}`,
        "--force-device-scale-factor=1",
        "--hide-scrollbars",
        "--force-prefers-reduced-motion",
        "--virtual-time-budget=5000",
        `--window-size=1440,${height}`,
        `--screenshot=${picture}`,
        `${new URL(`preview.html?board=${name}`, server.resolvedUrls.local[0])}`,
      ],
      { timeout: 60_000 },
    ).then(
      () => undefined,
      (error) => error,
    );
    if (!existsSync(picture)) throw new Error(`no picture of ${name}`, { cause: failure });
    console.log(picture);
  }
} finally {
  await server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
