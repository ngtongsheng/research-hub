// Saves posts for real in headless Chrome: a copy of the extension runs the sample adapter on an invented page
// and downloads into a temporary folder.
import assert from "node:assert/strict";
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { startChrome } from "../scripts/chrome.mjs";

const PAGE = "https://www.threads.com/sample";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpMIQAAAABJRU5ErkJggg==",
  "base64",
);
const extension = fileURLToPath(new URL("..", import.meta.url));
const realInbox = join(homedir(), "Downloads", "research-inbox");
const hadRealInbox = existsSync(realInbox);

const images = createServer((request, response) => {
  const found = request.url === "/one.png" || request.url === "/two.png";
  response.writeHead(found ? 200 : 404, { "content-type": "image/png" });
  response.end(found ? PNG : undefined);
});
const temp = mkdtempSync(join(tmpdir(), "rh-extension-"));
const sample = join(temp, "extension");
let imageOrigin = "";
let chrome;
let page;

const serve = (url) => {
  if (url !== PAGE) return undefined;
  const html = readFileSync(join(extension, "test/sample-site/index.html"), "utf8");
  // Saved pages carry the site's scripts, and the live sites restrict what runs: content scripts must cope.
  return {
    body: html.replaceAll("__IMAGES__", imageOrigin),
    headers: { "content-security-policy": "script-src 'none'" },
  };
};

before(async () => {
  await new Promise((done) => images.listen(0, "127.0.0.1", done));
  imageOrigin = `http://127.0.0.1:${images.address().port}`;

  cpSync(extension, sample, { recursive: true });
  cpSync(join(extension, "test/sample-site/adapter.js"), join(sample, "sample-adapter.js"));
  appendFileSync(join(sample, "sites.js"), `SITES.threads.images.push("${imageOrigin}");\n`);
  const manifest = JSON.parse(readFileSync(join(sample, "manifest.json"), "utf8"));
  manifest.content_scripts = [
    { matches: ["https://www.threads.com/*"], js: ["sample-adapter.js", "content/save-button.js"] },
  ];
  writeFileSync(join(sample, "manifest.json"), JSON.stringify(manifest));

  chrome = await startChrome({ extensionDir: sample, serve });
  page = await chrome.open(PAGE);
});

after(async () => {
  await chrome?.close();
  images.close();
  rmSync(temp, { recursive: true, force: true });
});

/** The buttons inside the closed shadow roots, with the index of the post each belongs to. */
async function buttons(target) {
  const { root } = await target.send("DOM.getDocument", { depth: -1, pierce: true });
  const found = [];
  let posts = 0;
  const walk = (node, post) => {
    const current = node.nodeName === "ARTICLE" ? posts++ : post;
    if (node.nodeName === "BUTTON") {
      const attributes = {};
      for (let i = 0; i < node.attributes.length; i += 2) attributes[node.attributes[i]] = node.attributes[i + 1];
      found.push({ post: current, nodeId: node.nodeId, state: attributes["data-state"], attributes });
    }
    for (const child of [...(node.shadowRoots ?? []), ...(node.children ?? [])]) walk(child, current);
  };
  walk(root);
  return found;
}

async function waitFor(check, what) {
  for (let tries = 0; tries < 100; tries++) {
    const value = await check();
    if (value) return value;
    await sleep(100);
  }
  assert.fail(`timed out waiting for ${what}`);
}

const waitForButtons = (count) =>
  waitFor(async () => {
    const found = await buttons(page);
    return found.length === count && found;
  }, `${count} buttons`);

const press = (index) => page.click(`document.querySelectorAll("research-hub-save")[${index}]`);

const waitForState = (index, state) =>
  waitFor(async () => {
    const button = (await buttons(page))[index];
    return button?.state === state && button;
  }, `button ${index} to be ${state}`);

const inbox = () => join(chrome.downloads, "research-inbox");
const savedPost = (folder) => JSON.parse(readFileSync(join(inbox(), folder, "post.json"), "utf8"));

test("one button on each post, whether present at load, added later or removed by the site", async () => {
  const atLoad = await waitForButtons(2);
  assert.deepEqual(
    atLoad.map((button) => button.post),
    [0, 1],
  );
  for (const { attributes } of atLoad) {
    assert.equal(attributes.title, "Save to research inbox");
    assert.equal(attributes["aria-label"], "Save to research inbox");
  }

  await page.evaluate(`document.querySelector("main").insertAdjacentHTML("beforeend",
    '<article data-post><p data-text>Added later, no permalink.</p><footer></footer></article>')`);
  await waitForButtons(3);

  await page.evaluate(`document.querySelector("research-hub-save").remove()`);
  await waitForButtons(3);
  await sleep(500); // long enough for a second batch to add a button twice
  assert.deepEqual(
    (await buttons(page)).map((button) => button.post),
    [0, 1, 2],
  );
});

test("a click made by a script saves nothing", async () => {
  for (const { nodeId } of await buttons(page)) {
    const { object } = await page.send("DOM.resolveNode", { nodeId });
    await page.send("Runtime.callFunctionOn", {
      objectId: object.objectId,
      functionDeclaration: `function () {
        this.click();
        this.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
      }`,
    });
  }
  await page.evaluate(`document.querySelectorAll("research-hub-save").forEach((host) => host.click())`);
  await sleep(1000);

  assert.deepEqual(readdirSync(chrome.downloads), []);
  assert.deepEqual(
    (await buttons(page)).map((button) => button.state),
    ["save", "save", "save"],
  );
});

test("a trusted click writes post.json and the image, and the post does not see the click", async () => {
  await page.evaluate(`window.seen = [];
    for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) {
      document.querySelector("article").addEventListener(type, () => window.seen.push(type));
    }`);
  await press(0);
  const button = await waitForState(0, "saved");

  assert.equal(button.attributes.title, "Saved to research inbox");
  assert.deepEqual(await page.evaluate("window.seen"), []);
  const { savedAt, ...post } = savedPost("threads-SampleOne");
  assert.ok(!Number.isNaN(Date.parse(savedAt)));
  assert.deepEqual(post, {
    version: 1,
    site: "threads",
    url: "https://www.threads.com/@sample_ada/post/SampleOne",
    author: "sample_ada",
    text: "Trying the paper-boat build tool this week. 纸船",
    links: ["https://example.com/paper-boat"],
    images: [{ file: "image-1.png", url: `${imageOrigin}/one.png` }],
    comments: [{ author: "sample_bo", text: "Works for me.", links: ["https://example.org/docs"] }],
  });
  assert.deepEqual(readFileSync(join(inbox(), "threads-SampleOne", "image-1.png")), PNG);
});

test("one failing image still saves the post", async () => {
  await press(1);
  const button = await waitForState(1, "saved");

  assert.equal(button.attributes.title, "Saved, 1 image missing");
  assert.deepEqual(savedPost("threads-SampleTwo").images, [
    { file: "image-1.png", url: `${imageOrigin}/two.png` },
    { file: null, url: `${imageOrigin}/missing.png` },
  ]);
});

test("saving a post again overwrites its folder", async () => {
  const first = savedPost("threads-SampleOne").savedAt;
  await press(0);
  await waitFor(() => savedPost("threads-SampleOne").savedAt !== first, "the second save");
  await waitForState(0, "saved");

  assert.deepEqual(readdirSync(inbox()).sort(), ["threads-SampleOne", "threads-SampleTwo"]);
  assert.deepEqual(readdirSync(join(inbox(), "threads-SampleOne")).sort(), ["image-1.png", "post.json"]);
});

test("a download Chrome cancels shows as failed", async () => {
  const asking = await startChrome({ extensionDir: sample, serve, askWhereToSave: true });
  try {
    const target = await asking.open(PAGE);
    await waitFor(async () => (await buttons(target)).length === 2, "buttons");
    await target.click(`document.querySelector("research-hub-save")`);
    const button = await waitFor(async () => {
      const [first] = await buttons(target);
      return first.state === "failed" && first;
    }, "the failed state");

    assert.equal(button.attributes.title, "Not saved: USER_CANCELED. Click to retry.");
    assert.equal(existsSync(join(asking.downloads, "research-inbox", "threads-SampleOne", "post.json")), false);
  } finally {
    await asking.close();
  }
});

test("the real Downloads folder is left alone", () => {
  assert.equal(existsSync(realInbox), hadRealInbox);
});
