// Runs the extension on pages saved from the real sites ("Webpage, Complete") and prints what each adapter finds.
// Counts only: saved pages are private. --show also prints the extracted text; keep that out of this repo.
//
//   node extension/scripts/verify-samples.mjs <folder with the saved pages> [--show]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { siteOfPage } from "../sites.js";
import { startChrome } from "./chrome.mjs";

const TYPES = {
  ".css": "text/css",
  ".gif": "image/gif",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};
const STYLES = "/research-hub-styles/";
const extension = fileURLToPath(new URL("..", import.meta.url));

const { values, positionals } = parseArgs({ allowPositionals: true, options: { show: { type: "boolean" } } });
const [folder] = positionals;
if (!folder) {
  console.error("Usage: node extension/scripts/verify-samples.mjs <folder with the saved pages> [--show]");
  process.exit(1);
}

/** @param {string} path */
function readSample(path) {
  // Latin-1 keeps every byte as it is and takes half the memory; Reddit pages are hundreds of megabytes.
  const saved = readFileSync(path, "latin1");
  const url = /<!-- saved from url=\(\d+\)(\S+) -->/.exec(saved.slice(0, 2_000))?.[1];
  // Reddit repeats the same style sheets in every shadow root: serve each once, or Chrome cannot take the page.
  /** @type {Map<string, number>} */
  const styles = new Map();
  const html = saved.replace(/<style[^>]*>([^<]{1000,})<\/style>/g, (_, css) => {
    if (!styles.has(css)) styles.set(css, styles.size);
    return `<link rel="stylesheet" href="${STYLES}${styles.get(css)}">`;
  });
  return { url, body: Buffer.from(html, "latin1"), styles: [...styles.keys()] };
}

/** Serves the page at its original address and its files from disk; every other request fails. */
function serveSample(path, { url, body, styles }) {
  const files = `${path.slice(0, -extname(path).length)}_files`;
  const page = url.split("#")[0];
  return (/** @type {string} */ requested) => {
    if (requested.split("#")[0] === page) {
      return { body, headers: { "content-security-policy": "script-src 'none'" } };
    }
    const pathname = decodeURIComponent(new URL(requested).pathname);
    if (pathname.startsWith(STYLES)) {
      const css = styles[Number(pathname.slice(STYLES.length))];
      return css === undefined ? undefined : { body: Buffer.from(css, "latin1"), contentType: "text/css" };
    }
    const file = join(files, basename(pathname));
    if (!pathname.includes("_files/") || !existsSync(file)) return undefined;
    return { body: readFileSync(file), contentType: TYPES[extname(file).toLowerCase()] ?? "image/jpeg" };
  };
}

/** What the adapter reads, and how many buttons the extension itself put on each post. */
function extraction(site) {
  const sources = ["content/page-content.js", `content/adapters/${site}.js`].map((file) =>
    readFileSync(join(extension, file), "utf8"),
  );
  return `(() => {
    ${sources.join("\n")}
    const adapter = globalThis.researchHubAdapter;
    return {
      buttons: document.querySelectorAll("research-hub-save").length,
      posts: [...adapter.findPosts(document)].map((post) => ({
        isVisible: post.checkVisibility(),
        buttons: post.querySelectorAll("research-hub-save").length,
        ...adapter.read(post),
      })),
    };
  })()`;
}

async function verify(path) {
  const sample = readSample(path);
  const site = sample.url && siteOfPage(new URL(sample.url).origin);
  if (!site) return { site: "unknown", problem: "no saved address of a supported site" };

  const chrome = await startChrome({ extensionDir: extension, serve: serveSample(path, sample) });
  try {
    const page = await chrome.open(sample.url);
    for (let tries = 0; tries < 300; tries++) {
      if (await page.evaluate('location.href !== "about:blank" && document.readyState === "complete"')) break;
      await sleep(200);
    }
    await sleep(1_000); // the content script places its buttons after the page has loaded
    const { buttons, posts } = await page.evaluate(extraction(site));
    const count = (/** @type {(post: any) => unknown} */ test) => posts.filter(test).length;
    return {
      site,
      posts,
      counts: {
        posts: posts.length,
        visible: count((post) => post.isVisible),
        buttons,
        "one button": count((post) => post.buttons === 1),
        text: count((post) => post.text),
        author: count((post) => post.author),
        permalink: count((post) => post.url),
        links: count((post) => post.links.length),
        images: count((post) => post.images.length),
        "with comments": count((post) => post.comments.length),
        comments: posts.reduce((total, post) => total + post.comments.length, 0),
      },
    };
  } finally {
    await chrome.close();
  }
}

const samples = readdirSync(folder).filter((name) => /\.html?$/i.test(name));
let failed = samples.length === 0;
if (failed) console.error("No saved pages in that folder.");
for (const [index, name] of samples.entries()) {
  const { site, posts, counts, problem } = await verify(join(folder, name));
  // Never the file name: it holds the title of the post.
  const summary = counts && Object.entries(counts).map(([what, count]) => `${what} ${count}`);
  console.log(`${index + 1}. ${site}: ${summary?.join(", ") ?? problem}`);
  if (values.show && posts) console.log(JSON.stringify(posts, null, 2));
  if (!counts || counts.posts === 0 || counts["one button"] !== counts.posts || counts.buttons !== counts.posts) {
    failed = true;
  }
}
process.exitCode = failed ? 1 : 0;
