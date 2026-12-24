import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { buildPost } from "../post-file.js";

const SAVED_AT = "2026-01-02T03:04:05.000Z";
const build = (post, site = "threads") => buildPost(site, post, SAVED_AT);
const folderOf = async (url, site) => (await build({ url }, site)).folder;

test("names the folder after the id in the permalink", async () => {
  assert.equal(await folderOf("https://www.threads.com/@sample/post/Ab_c-1?x=1"), "threads-Ab_c-1");
  assert.equal(await folderOf("https://www.reddit.com/r/sample/comments/1abc/a_title/", "reddit"), "reddit-1abc");
  assert.equal(await folderOf("https://www.reddit.com/r/sample/comments/1abc/post/d2ef/", "reddit"), "reddit-1abc");
  assert.equal(await folderOf("https://www.facebook.com/sample/posts/pfbid0Xy", "facebook"), "facebook-pfbid0Xy");
  assert.equal(await folderOf("https://www.facebook.com/permalink.php?story_fbid=42&id=7", "facebook"), "facebook-42");
});

test("keeps a hostile permalink inside one safe folder name", async () => {
  const hostile = [
    "https://www.threads.com/post/../../..",
    "https://www.threads.com/post/..%2F..%2Fevil",
    "https://www.threads.com/post/..\\..\\Windows",
    "https://www.threads.com/?v=../../etc",
    "https://www.threads.com/post/CON",
    "https://www.threads.com/post/a.b%20c:d",
    `https://www.threads.com/post/${"x".repeat(500)}`,
  ];
  for (const url of hostile) assert.match(await folderOf(url), /^threads-[A-Za-z0-9_-]{1,80}$/);
  assert.equal(await folderOf("https://www.threads.com/?v=../../etc"), "threads-etc");
  assert.equal(await folderOf("https://www.threads.com/post/CON"), "threads-CON");
  assert.equal(await folderOf(hostile.at(-1)), `threads-${"x".repeat(80)}`);
});

test("without a permalink, names the folder after author and text", async () => {
  const hash = createHash("sha256")
    .update(JSON.stringify(["sample", "hello"]))
    .digest("hex")
    .slice(0, 12);
  for (const url of [null, "javascript:alert(1)", "https://www.threads.com/"]) {
    assert.equal((await build({ url, author: "sample", text: "hello" })).folder, `threads-${hash}`);
  }
});

test("unwraps redirectors, drops click ids and repeats, keeps only web links", async () => {
  const { post } = await build({
    links: [
      "https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2Fa&h=1",
      "https://lm.facebook.com/l.php?u=https%3A%2F%2Fexample.com%2Fb",
      "https://l.threads.com/?u=https%3A%2F%2Fexample.com%2Fc%3Ffbclid%3Dz",
      "https://l.instagram.com/?u=https%3A%2F%2Fexample.com%2Fd",
      "https://example.com/a?fbclid=abc",
      "https://example.com/e?q=a%20b",
      "https://l.threads.com/?u=javascript%3Aalert(1)",
      "javascript:alert(1)",
      "file:///C:/secret.txt",
      "data:text/plain,hi",
      "not a link",
      7,
    ],
  });
  assert.deepEqual(post.links, [
    "https://example.com/a",
    "https://example.com/b",
    "https://example.com/c",
    "https://example.com/d",
    "https://example.com/e?q=a%20b",
  ]);
});

test("keeps only images from the site's own hosts", async () => {
  const { post } = await build({
    images: [
      "https://scontent.cdninstagram.com/a.WEBP?sig=1",
      "https://x.fbcdn.net/photo",
      "https://evil.example/a.png",
      "https://cdninstagram.com.evil.example/a.png",
      "https://evilfbcdn.net/a.png",
      "http://x.fbcdn.net/a.png",
      "https://x.fbcdn.net/run.exe",
    ],
  });
  assert.deepEqual(post.images, [
    { file: "image-1.webp", url: "https://scontent.cdninstagram.com/a.WEBP?sig=1" },
    { file: "image-2.jpg", url: "https://x.fbcdn.net/photo" },
    { file: "image-3.jpg", url: "https://x.fbcdn.net/run.exe" },
  ]);
  const reddit = await build({ images: ["https://i.redd.it/a.gif", "https://x.fbcdn.net/a.png"] }, "reddit");
  assert.deepEqual(reddit.post.images, [{ file: "image-1.gif", url: "https://i.redd.it/a.gif" }]);
});

test("clips long text and long lists", async () => {
  const many = (count, make) => Array.from({ length: count }, (_, index) => make(index));
  const { post } = await build({
    text: "t".repeat(30_000),
    links: many(80, (i) => `https://example.com/${i}`),
    images: many(30, (i) => `https://x.fbcdn.net/${i}.png`),
    comments: many(130, () => ({ author: null, text: "c".repeat(3_000), links: [] })),
  });
  assert.equal(post.text.length, 20_000);
  assert.equal(post.links.length, 50);
  assert.equal(post.images.length, 20);
  assert.equal(post.comments.length, 100);
  assert.equal(post.comments[0].text.length, 2_000);
});

test("fills the format when the page knows nothing", async () => {
  const { post } = await build({ url: null, author: null, text: null });
  assert.deepEqual(post, {
    version: 1,
    site: "threads",
    url: null,
    author: null,
    text: "",
    links: [],
    images: [],
    comments: [],
    savedAt: SAVED_AT,
  });
});

test("refuses a message of the wrong shape", async () => {
  for (const bad of [null, "post", [], { text: 1 }, { links: "https://example.com" }, { comments: [null] }]) {
    await assert.rejects(build(bad), /^Error: bad /);
  }
});
