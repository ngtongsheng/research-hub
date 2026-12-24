import { describe, expect, test } from "vitest";
import { parseNote } from "./parse-note.ts";

const PATH = "C:\\vault\\research\\projects\\owner-name.md";

const note = (properties: Record<string, string> = {}, body = "") => {
  const all = {
    url: '"https://github.com/owner/name"',
    source: "github",
    summary: '"One line."',
    status: "new",
    category: "dev-tools",
    tags: "[mcp, ai-agents]",
    license: '"MIT"',
    stars: "1234",
    last_commit: "2026-12-22",
    ...properties,
  };
  const lines = Object.entries(all).map(([key, value]) => `${key}: ${value}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}`;
};

const BODY = `## What it does

Runs \`npx name\`, see [the docs](https://example.com/a_(b)).

## Why it is interesting

Small.

## Caveats

- Not part of about.

## My notes
`;

describe("parseNote", () => {
  test("reads a full note", () => {
    expect(parseNote(PATH, note({}, BODY))).toEqual({
      path: PATH,
      url: "https://github.com/owner/name",
      owner: "owner",
      name: "name",
      summary: "One line.",
      category: "dev-tools",
      tags: ["mcp", "ai-agents"],
      license: "MIT",
      stars: 1234,
      lastCommit: "2026-12-22",
      about: "Runs npx name, see the docs.\n\nSmall.",
    });
  });

  test("leaves empty stars and license unknown", () => {
    expect(parseNote(PATH, note({ stars: "", license: '""' }))).toMatchObject({ stars: null, license: null });
  });

  test("turns an unknown category into other", () => {
    expect(parseNote(PATH, note({ category: "toString" }))).toMatchObject({ category: "other" });
  });

  test("reads CRLF notes the same as LF notes", () => {
    const text = note({}, BODY);
    expect(parseNote(PATH, text.replaceAll("\n", "\r\n"))).toEqual(parseNote(PATH, text));
  });

  test("takes owner and name from a url that is not GitHub", () => {
    expect(parseNote(PATH, note({ url: '"https://huggingface.co/org/model"' }))).toMatchObject({
      owner: "org",
      name: "model",
    });
    expect(parseNote(PATH, note({ url: '"https://example.com/"' }))).toMatchObject({
      owner: "example.com",
      name: "example.com",
    });
  });

  test.each([
    ["no frontmatter", "## What it does\n", "no frontmatter"],
    ["invalid YAML", "---\nurl: [\n---\n", expect.any(String)],
    ["no properties", "---\njust text\n---\n", "frontmatter is not a list of properties"],
    ["a url that is not a web address", note({ url: '"file:///etc/passwd"' }), "url is missing or not a web address"],
    ["an unreadable file", null, "file could not be read"],
  ])("reports %s with the file name", (_case, text, reason) => {
    expect(parseNote(PATH, text)).toEqual({ fileName: "owner-name.md", reason });
  });
});
