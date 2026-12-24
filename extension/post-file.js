// Turns what a page reported into the folder name and post.json of one saved post. The page's content is
// untrusted: everything is checked and clipped here, and only the reduced permalink id reaches a path.
import { isSiteImage } from "./sites.js";

/** @typedef {import("./sites.js").Site} Site */

const MAX = { text: 20_000, comment: 2_000, comments: 100, links: 50, images: 20, author: 200, url: 2_048, id: 80 };

// Sites that send outgoing links through their own address, with the real one in "u".
const REDIRECTORS = ["l.facebook.com", "lm.facebook.com", "l.threads.com", "l.instagram.com"];

/**
 * @param {Site} site
 * @param {unknown} input the adapter's read() result
 * @param {string} savedAt
 */
export async function buildPost(site, input, savedAt) {
  const page = record(input, "post");
  const url = cleanLink(optionalString(page.url, "url", MAX.url));
  const author = optionalString(page.author, "author", MAX.author);
  const text = optionalString(page.text, "text", MAX.text) ?? "";
  const images = siteImages(site, list(page.images, "images"));
  const comments = list(page.comments, "comments")
    .slice(0, MAX.comments)
    .map((entry) => {
      const comment = record(entry, "comment");
      return {
        author: optionalString(comment.author, "comment author", MAX.author),
        text: optionalString(comment.text, "comment text", MAX.comment) ?? "",
        links: cleanLinks(list(comment.links, "comment links")),
      };
    });
  const id = (url && permalinkId(url)) || (await contentId(author, text));
  const links = cleanLinks(list(page.links, "links"));

  return {
    folder: `${site}-${id}`,
    post: { version: 1, site, url, author, text, links, images, comments, savedAt },
  };
}

/**
 * @param {unknown} value
 * @param {string} name
 * @returns {Record<string, unknown>}
 */
function record(value, name) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`bad ${name}`);
  return /** @type {Record<string, unknown>} */ (value);
}

/**
 * @param {unknown} value
 * @param {string} name
 * @returns {unknown[]}
 */
function list(value, name) {
  if (value === null || value === undefined) return [];
  if (!Array.isArray(value)) throw new Error(`bad ${name}`);
  return value;
}

/**
 * @param {unknown} value
 * @param {string} name
 * @param {number} max
 */
function optionalString(value, name, max) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") throw new Error(`bad ${name}`);
  return value.slice(0, max);
}

/**
 * An http(s) address without redirector or click id, or null.
 * @param {unknown} value
 * @returns {string | null}
 */
function cleanLink(value) {
  const url = typeof value === "string" ? URL.parse(value) : null;
  if (!url) return null;
  const target = REDIRECTORS.includes(url.hostname) ? url.searchParams.get("u") : null;
  if (target) return cleanLink(target);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  // Guarded because delete() re-encodes the whole query even when there is nothing to delete.
  if (url.searchParams.has("fbclid")) url.searchParams.delete("fbclid");
  return url.href.length > MAX.url ? null : url.href;
}

/** @param {unknown[]} values */
function cleanLinks(values) {
  const links = values.map(cleanLink).filter((link) => link !== null);
  return [...new Set(links)].slice(0, MAX.links);
}

/**
 * @param {Site} site
 * @param {unknown[]} values
 */
function siteImages(site, values) {
  const urls = values.flatMap((value) => {
    const url = typeof value === "string" && value.length <= MAX.url ? URL.parse(value) : null;
    return url && isSiteImage(site, url) ? [url.href] : [];
  });
  return [...new Set(urls)].slice(0, MAX.images).map((url, index) => {
    const extension = /\.(jpg|jpeg|png|webp|gif)$/i.exec(new URL(url).pathname)?.[1].toLowerCase() ?? "jpg";
    return { file: /** @type {string | null} */ (`image-${index + 1}.${extension}`), url };
  });
}

/** @param {string} permalink */
function permalinkId(permalink) {
  const { pathname, searchParams } = new URL(permalink);
  const id =
    searchParams.get("story_fbid") ??
    searchParams.get("fbid") ??
    searchParams.get("v") ??
    /\/comments\/([^/]+)/.exec(pathname)?.[1] ??
    /\/(?:posts|post|permalink)\/([^/]+)/.exec(pathname)?.[1] ??
    pathname.split("/").filter(Boolean).at(-1) ??
    "";
  return id.replace(/[^A-Za-z0-9_-]/g, "").slice(0, MAX.id);
}

/**
 * Stands in for the id of a post without a permalink.
 * @param {string | null} author
 * @param {string} text
 */
async function contentId(author, text) {
  const bytes = new TextEncoder().encode(JSON.stringify([author, text]));
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest.slice(0, 6), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
