// Drives the installed Chrome headless over the DevTools pipe, with an unpacked extension loaded. Pages come
// from the caller's serve() and all DNS is blocked, so nothing reaches a real site.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const DEFAULT_CHROME =
  process.platform === "darwin"
    ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    : "C:/Program Files/Google/Chrome/Application/chrome.exe";

/** @typedef {{ body: string | Buffer, contentType?: string, headers?: Record<string, string> }} Served */

/**
 * @param {object} options
 * @param {string} options.extensionDir
 * @param {(url: string) => Served | undefined} options.serve answers a page request; anything else fails
 * @param {boolean} [options.askWhereToSave] Chrome's download setting; headless cancels every download with it on
 */
export async function startChrome({ extensionDir, serve, askWhereToSave = false }) {
  const profile = mkdtempSync(join(tmpdir(), "rh-chrome-"));
  const downloads = join(profile, "downloads");
  mkdirSync(downloads);
  mkdirSync(join(profile, "Default"));
  // Without this the temporary profile still downloads into the real Downloads folder.
  writeFileSync(
    join(profile, "Default", "Preferences"),
    JSON.stringify({ download: { default_directory: downloads, prompt_for_download: askWhereToSave } }),
  );
  const chrome = spawn(
    process.env.CHROME ?? DEFAULT_CHROME,
    [
      "--headless",
      "--remote-debugging-pipe",
      "--enable-unsafe-extension-debugging", // required by Extensions.loadUnpacked
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-proxy-server", // a proxy would resolve names itself and get around the next rule
      "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] },
  );
  const input = /** @type {import("node:stream").Writable} */ (chrome.stdio[3]);
  const output = /** @type {import("node:stream").Readable} */ (chrome.stdio[4]);
  const exited = new Promise((done) => {
    chrome.once("exit", done);
    chrome.once("error", done);
  });

  let nextId = 0;
  const waiting = new Map();
  /**
   * @param {string} method
   * @param {object} [params]
   * @param {string} [sessionId]
   * @returns {Promise<any>}
   */
  function send(method, params = {}, sessionId) {
    return new Promise((done, fail) => {
      const id = ++nextId;
      waiting.set(id, { done, fail, method });
      input.write(`${JSON.stringify({ id, method, params, sessionId })}\0`);
    });
  }
  exited.then(() => {
    for (const { fail, method } of waiting.values()) fail(new Error(`Chrome exited during ${method}`));
  });
  // Writing to a Chrome that already exited: the pending calls are rejected above.
  input.on("error", () => {});

  // Messages are JSON, separated by a NUL byte.
  let buffer = "";
  output.setEncoding("utf8");
  output.on("data", (chunk) => {
    buffer += chunk;
    for (let end = buffer.indexOf("\0"); end >= 0; end = buffer.indexOf("\0")) {
      const message = JSON.parse(buffer.slice(0, end));
      buffer = buffer.slice(end + 1);
      if (message.method === "Fetch.requestPaused") answer(message);
      const call = waiting.get(message.id);
      if (!call) continue;
      waiting.delete(message.id);
      if (message.error) call.fail(new Error(`${call.method}: ${message.error.message}`));
      else call.done(message.result);
    }
  });

  function answer({ params: { requestId, request }, sessionId }) {
    const served = serve(request.url);
    if (!served) return send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }, sessionId);
    const headers = { "content-type": served.contentType ?? "text/html; charset=utf-8", ...served.headers };
    return send(
      "Fetch.fulfillRequest",
      {
        requestId,
        responseCode: 200,
        responseHeaders: Object.entries(headers).map(([name, value]) => ({ name, value })),
        body: Buffer.from(served.body).toString("base64"),
      },
      sessionId,
    );
  }

  async function close() {
    const timer = setTimeout(() => chrome.kill(), 5_000);
    send("Browser.close").catch(() => {}); // Chrome may exit before it replies.
    await exited;
    clearTimeout(timer);
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }

  /** @param {string} url */
  async function open(url) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    /** @type {(method: string, params?: object) => Promise<any>} */
    const call = (method, params) => send(method, params, sessionId);

    /** @param {string} expression */
    async function evaluate(expression) {
      const { result, exceptionDetails } = await call("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    }

    /** A trusted click in the middle of the element the expression returns. @param {string} expression */
    async function click(expression) {
      const point = await evaluate(`(() => {
        const element = ${expression};
        element.scrollIntoView({ block: "center" });
        const box = element.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      })()`);
      for (const type of ["mousePressed", "mouseReleased"]) {
        await call("Input.dispatchMouseEvent", { type, ...point, button: "left", clickCount: 1 });
      }
    }

    // Covers the page only: chrome.downloads requests bypass it, so test images are served from 127.0.0.1.
    await call("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    await call("Page.navigate", { url });
    return { send: call, evaluate, click };
  }

  try {
    await send("Extensions.loadUnpacked", { path: resolve(extensionDir) });
  } catch (error) {
    await close();
    throw error;
  }
  return { downloads, open, close };
}
