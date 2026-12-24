import { parse } from "yaml";
import { type Project, toProject } from "./project.ts";

export type NoteError = { fileName: string; reason: string };

const ABOUT_SECTIONS = ["What it does", "Why it is interesting"];

/** `text` is null when the file could not be read. A bad note becomes a NoteError; this never throws. */
export function parseNote(path: string, text: string | null): Project | NoteError {
  try {
    if (text === null) throw new Error("file could not be read");
    // trimStart also drops the byte order mark some Windows editors write.
    const note = text.trimStart().replace(/\r\n/g, "\n");
    const match = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(note);
    if (!match) throw new Error("no frontmatter");
    const [frontmatter, yaml] = match;
    return toProject(path, parse(yaml), aboutOf(note.slice(frontmatter.length)));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { fileName: path.split(/[\\/]/).pop() ?? path, reason };
  }
}

export const isNoteError = (entry: Project | NoteError): entry is NoteError => "reason" in entry;

function aboutOf(body: string): string {
  const sections = body.split(/^## +/m).map((section) => {
    const [title, ...lines] = section.split("\n");
    return { title: title.trim(), content: lines.join("\n").trim() };
  });
  const about = ABOUT_SECTIONS.map((wanted) => sections.find(({ title }) => title === wanted)?.content);
  return plainText(about.filter(Boolean).join("\n\n"));
}

// Markdown links (one level of parentheses in the target) keep their label; backticks go.
const plainText = (markdown: string) =>
  markdown.replace(/!?\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, "$1").replaceAll("`", "");
