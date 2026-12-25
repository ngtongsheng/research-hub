import { describe, expect, test } from "vitest";
import { describeSync } from "./sync.ts";

interface Parts {
  version?: number;
  model?: string;
  added?: string[];
  posts?: object;
  stats?: object;
}

const output = ({ posts, stats, ...parts }: Parts = {}) =>
  JSON.stringify({
    version: 1,
    model: "not-needed",
    added: [],
    posts: { done: 0, waiting: 0, left: [], failed: [], ...posts },
    stats: { updated: 0, unchanged: 3, failed: [], ...stats },
    ...parts,
  });

const left = (folder: string) => ({ folder, reason: "no GitHub link" });

describe("describeSync", () => {
  test("says so when nothing changed", () => {
    expect(describeSync(output()).lines).toEqual(["Everything is up to date"]);
    expect(describeSync(output({ posts: { done: 1 } })).lines).toEqual(["Everything is up to date"]);
  });

  test("counts one of each in the singular", () => {
    const run = output({ added: ["a.md"], posts: { left: [left("threads-a")] }, stats: { updated: 1 } });
    expect(describeSync(run).lines).toEqual(["1 note added, 1 note updated, 1 post left for /research"]);
  });

  test("counts several in the plural", () => {
    const run = output({
      added: ["a.md", "b.md"],
      posts: { left: [left("threads-a"), left("threads-b")] },
      stats: { updated: 3 },
    });
    expect(describeSync(run).lines).toEqual(["2 notes added, 3 notes updated, 2 posts left for /research"]);
  });

  test("leaves out the parts with zero", () => {
    expect(describeSync(output({ stats: { updated: 2 } })).lines).toEqual(["2 notes updated"]);
  });

  test("says how many posts wait for the model", () => {
    expect(describeSync(output({ model: "unavailable", posts: { waiting: 1 } })).lines).toEqual([
      "Local model is not running: 1 saved post waits",
    ]);
    expect(describeSync(output({ model: "unavailable", posts: { waiting: 4 }, stats: { updated: 1 } })).lines).toEqual([
      "1 note updated",
      "Local model is not running: 4 saved posts wait",
    ]);
  });

  test("says nothing about a missing model when no post waits", () => {
    expect(describeSync(output({ model: "unavailable" })).lines).toEqual(["Everything is up to date"]);
  });

  test("names failed notes and posts with their reasons", () => {
    const note = { file: "owner-gone.md", reason: "repo not found" };
    const post = { folder: "reddit-def", reason: "GitHub did not answer" };
    expect(describeSync(output({ stats: { failed: [note] } })).lines).toEqual([
      "1 item failed: owner-gone.md (repo not found)",
    ]);
    expect(describeSync(output({ posts: { failed: [post] }, stats: { failed: [note] } })).lines).toEqual([
      "2 items failed: owner-gone.md (repo not found); reddit-def (GitHub did not answer)",
    ]);
  });

  test("marks a result with a failed note or post, and no other", () => {
    const failed = [{ file: "owner-gone.md", folder: "reddit-def", reason: "repo not found" }];
    expect(describeSync(output({ stats: { failed } })).hasFailures).toBe(true);
    expect(describeSync(output({ posts: { failed } })).hasFailures).toBe(true);
    const waiting = output({ model: "unavailable", posts: { waiting: 2, left: [left("threads-a")] } });
    expect(describeSync(waiting).hasFailures).toBe(false);
  });

  test("titles a run with failures apart from one without", () => {
    const failed = [{ file: "owner-gone.md", reason: "repo not found" }];
    expect(describeSync(output({ stats: { failed } })).title).toBe("Not everything synced");
    expect(describeSync(output({ model: "unavailable", posts: { waiting: 1 } })).title).toBe("Synced");
  });

  test.each([
    ["nothing", ""],
    ["text that is not JSON", "Warning: something"],
    ["a list", "[]"],
    ["a missing part", JSON.stringify({ version: 1, model: "ok", added: [] })],
    ["a count that is text", output({ stats: { updated: "1" } })],
    ["an unknown model state", output({ model: "asleep" })],
    ["a failed item without a reason", output({ posts: { failed: [{ folder: "reddit-def" }] } })],
  ])("rejects %s", (_case, text) => {
    expect(() => describeSync(text)).toThrow("could not be read");
  });

  test("rejects another version", () => {
    expect(() => describeSync(output({ version: 2 }))).toThrow("different versions");
  });
});
