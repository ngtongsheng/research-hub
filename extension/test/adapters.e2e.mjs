// Clicks every save button on one invented page per site and checks the saved posts. The pages in fixtures/ have the
// structure the real sites had in December 2026, with none of their content.
import assert from "node:assert/strict";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { startChrome } from "../scripts/chrome.mjs";

const PAGES = {
  threads: "https://www.threads.com/@sample_bo/post/SampleOpen",
  facebook: "https://www.facebook.com/sample.bo/posts/pfbidOpen",
  reddit: "https://www.reddit.com/r/sample/comments/abc1/paper_boats/",
};
const source = fileURLToPath(new URL("..", import.meta.url));
const temp = mkdtempSync(join(tmpdir(), "rh-adapters-"));
const extension = join(temp, "extension");

const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

/** An image as wide as its address says. */
function imageAt(url) {
  const image = Buffer.from(GIF);
  image.writeUInt16LE(Number(new URL(url, "http://127.0.0.1").searchParams.get("w")), 6);
  return image;
}

// For the downloads; the page's own requests go through serve().
const images = createServer((request, response) => {
  response.writeHead(200, { "content-type": "image/gif" });
  response.end(imageAt(request.url));
});
let origin = "";
let chrome;

function serve(url) {
  if (url.startsWith(origin)) return { body: imageAt(url), contentType: "image/gif" };
  const site = Object.keys(PAGES).find((name) => PAGES[name] === url);
  if (!site) return undefined;
  const html = readFileSync(join(source, "test/fixtures", `${site}.html`), "utf8");
  return {
    body: html.replaceAll("__IMAGES__", origin),
    headers: { "content-security-policy": "script-src 'none'" },
  };
}

before(async () => {
  await new Promise((done) => images.listen(0, "127.0.0.1", done));
  origin = `http://127.0.0.1:${images.address().port}`;
  cpSync(source, extension, { recursive: true });
  appendFileSync(
    join(extension, "sites.js"),
    `for (const site of Object.values(SITES)) site.images.push("${origin}");\n`,
  );
  chrome = await startChrome({ extensionDir: extension, serve });
});

after(async () => {
  await chrome?.close();
  images.close();
  rmSync(temp, { recursive: true, force: true });
});

async function waitFor(check, what) {
  for (let tries = 0; tries < 100; tries++) {
    const value = await check();
    if (value) return value;
    await sleep(100);
  }
  assert.fail(`timed out waiting for ${what}`);
}

/** Saves every visible post of a page and returns them by folder, without the fields every post has. */
async function saveAll(site) {
  const page = await chrome.open(PAGES[site]);
  const visible = '[...document.querySelectorAll("research-hub-save")].filter((host) => host.checkVisibility())';
  await waitFor(() => page.evaluate('document.querySelector("research-hub-save") !== null'), "buttons");
  await sleep(500); // long enough for a button in a wrong place to appear
  const inbox = join(chrome.downloads, "research-inbox");
  const saved = () => (existsSync(inbox) ? readdirSync(inbox).filter((name) => name.startsWith(`${site}-`)) : []);
  const isComplete = (folder) => existsSync(join(inbox, folder, "post.json"));

  const count = await page.evaluate(`${visible}.length`);
  for (let index = 0; index < count; index++) {
    await page.click(`${visible}[${index}]`);
    await waitFor(() => saved().length === index + 1 && saved().every(isComplete), `${site} post ${index}`);
  }
  return Object.fromEntries(
    saved().map((folder) => {
      const {
        version,
        site: savedSite,
        savedAt,
        ...post
      } = JSON.parse(readFileSync(join(inbox, folder, "post.json"), "utf8"));
      assert.deepEqual([version, savedSite, typeof savedAt], [1, site, "string"]);
      for (const { file } of post.images) assert.ok(existsSync(join(inbox, folder, file)));
      return [folder, post];
    }),
  );
}

test("Threads: the opened post with its quote and replies, and the post it answers", async () => {
  assert.deepEqual(await saveAll("threads"), {
    "threads-SampleRoot": {
      url: "https://www.threads.com/@sample_ada/post/SampleRoot",
      author: "sample_ada",
      text: "Which kettle firmware do you run?",
      links: [],
      images: [],
      comments: [],
    },
    "threads-SampleOpen": {
      url: "https://www.threads.com/@sample_bo/post/SampleOpen",
      author: "sample_bo",
      text: "I moved to PaperKettle. 纸壶\nNotes: example.com/kettle-n...\nPaperKettle 2 is out.",
      links: ["https://example.com/kettle-notes", "https://www.threads.com/@sample_cy/post/SampleQuoted"],
      images: [{ file: "image-1.gif", url: `${origin}/kettle.gif?w=1200` }],
      comments: [
        { author: "sample_dee", text: "Same here, see example.org/setup", links: ["https://example.org/setup"] },
      ],
    },
  });
});

test("Facebook: the opened post with its shared post and comments, and one from the feed behind it", async () => {
  assert.deepEqual(await saveAll("facebook"), {
    // Not the page's own address, where its time link leads.
    "facebook-1001": {
      url: "https://www.facebook.com/photo/?fbid=1001&set=a.1",
      author: "Sample Ada",
      text: "Our paper boats float now...",
      links: [],
      images: [{ file: "image-1.gif", url: `${origin}/boat.gif?w=720` }],
      comments: [],
    },
    "facebook-pfbidOpen": {
      url: "https://www.facebook.com/sample.bo/posts/pfbidOpen",
      author: "Sample Bo",
      text: "Folding guide ⛵\nWritten by Sample Cy\n\nFirst draft of the guide.",
      links: ["https://example.com/folding", "https://www.facebook.com/sample.cy/posts/pfbidShared"],
      images: [{ file: "image-1.gif", url: `${origin}/card.gif?w=500` }],
      comments: [{ author: "Sample Dee", text: "Mine sank. Try example.org/wax", links: ["https://example.org/wax"] }],
    },
  });
});

test("Reddit: a gallery post with comments and a link post", async () => {
  assert.deepEqual(await saveAll("reddit"), {
    "reddit-abc1": {
      url: "https://www.reddit.com/r/sample/comments/abc1/paper_boats/",
      author: "sample_ada",
      text: "Paper boats\n\nFolded from one sheet.\n\nNo glue\nNo tape\n\nGuide: here, after my first try",
      links: ["https://example.com/boats", "https://www.reddit.com/r/sample/comments/abc0/first_try/"],
      images: [
        { file: "image-1.gif", url: `${origin}/paper-boats-v0-boatone.gif?w=640` },
        { file: "image-2.gif", url: `${origin}/boattwo.gif?w=1080` },
      ],
      comments: [
        { author: "[deleted]", text: "", links: [] },
        { author: "sample_bo", text: "Mine sank.\n\nTry wax", links: ["https://example.org/wax"] },
      ],
    },
    "reddit-abc2": {
      url: "https://www.reddit.com/r/sample/comments/abc2/a_talk/",
      author: "sample_cy",
      text: "A talk on folding",
      links: ["https://example.net/talk"],
      images: [],
      comments: [],
    },
  });
});
