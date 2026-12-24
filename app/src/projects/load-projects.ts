import { invoke } from "@tauri-apps/api/core";
import { isNoteError, type NoteError, parseNote } from "./parse-note.ts";
import type { Project } from "./project.ts";

// Mirrors the Rust `ProjectNotes` in src-tauri/src/notes.rs.
type ProjectNotes =
  { status: "missing"; dir: string } | { status: "found"; dir: string; notes: { path: string; text: string | null }[] };

export type LoadedProjects =
  { status: "missing"; dir: string } | { status: "found"; dir: string; projects: Project[]; errors: NoteError[] };

export async function loadProjects(): Promise<LoadedProjects> {
  const result = await invoke<ProjectNotes>("read_project_notes");
  if (result.status === "missing") return result;
  const entries = result.notes.map(({ path, text }) => parseNote(path, text));
  return {
    status: "found",
    dir: result.dir,
    projects: entries.filter((entry): entry is Project => !isNoteError(entry)),
    errors: entries.filter(isNoteError),
  };
}
