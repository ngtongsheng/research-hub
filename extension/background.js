import { buildPost } from "./post-file.js";
import { siteOfPage } from "./sites.js";

const INBOX = "research-inbox";
const TIMEOUT_MS = 60_000;
const POLL_MS = 200;

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type !== "save") return false;
  save(siteOfPage(sender.origin), message.post).then(reply, (error) =>
    reply({ state: "failed", reason: error.message }),
  );
  return true;
});

/**
 * @param {import("./sites.js").Site | undefined} site
 * @param {unknown} input
 */
async function save(site, input) {
  if (!site) throw new Error("unknown site");
  const { folder, post } = await buildPost(site, input, new Date().toISOString());
  const images = await Promise.all(
    post.images.map(({ file, url }) =>
      download(url, `${INBOX}/${folder}/${file}`).then(
        () => ({ file, url }),
        () => ({ file: null, url }),
      ),
    ),
  );
  // Written last: a folder without post.json is incomplete and ignored.
  const json = new TextEncoder().encode(`${JSON.stringify({ ...post, images }, null, 2)}\n`);
  await download(`data:application/json;base64,${json.toBase64()}`, `${INBOX}/${folder}/post.json`);
  return { state: "saved", missing: images.filter((image) => !image.file).length };
}

/**
 * Resolves once the file is on disk and throws Chrome's reason otherwise. Polling also keeps the worker alive.
 * @param {string} url
 * @param {string} filename path under the Downloads folder
 */
async function download(url, filename) {
  const id = await chrome.downloads.download({ url, filename, conflictAction: "overwrite", saveAs: false });
  const deadline = Date.now() + TIMEOUT_MS;
  while (Date.now() < deadline) {
    const [item] = await chrome.downloads.search({ id });
    if (item?.state === "complete") return;
    if (item?.state !== "in_progress") throw new Error(item?.error ?? "download removed");
    await new Promise((done) => setTimeout(done, POLL_MS));
  }
  await chrome.downloads.cancel(id);
  throw new Error("download timed out");
}
