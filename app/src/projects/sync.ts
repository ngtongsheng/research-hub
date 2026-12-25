// "Sync all": runs the sync script through src-tauri/src/sync.rs and words its result for the page.

import { invoke } from "@tauri-apps/api/core";

type Guard<T> = (value: unknown) => value is T;
type Fields = Record<string, Guard<unknown>>;
type Shape<F extends Fields> = { [Key in keyof F]: F[Key] extends Guard<infer T> ? T : never };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string";
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;
const isModelState = (value: unknown): value is "ok" | "unavailable" | "not-needed" =>
  value === "ok" || value === "unavailable" || value === "not-needed";
const listOf =
  <T>(item: Guard<T>) =>
  (value: unknown): value is T[] =>
    Array.isArray(value) && value.every(item);
const shape =
  <F extends Fields>(fields: F) =>
  (value: unknown): value is Shape<F> =>
    isRecord(value) && Object.entries(fields).every(([key, guard]) => guard(value[key]));

// Version 1 of what `bin/research-sync.mjs` in ~/friday prints.
const isResult = shape({
  model: isModelState,
  added: listOf(isText),
  posts: shape({
    done: isCount,
    waiting: isCount,
    left: listOf(shape({ folder: isText, reason: isText })),
    failed: listOf(shape({ folder: isText, reason: isText })),
  }),
  stats: shape({
    updated: isCount,
    unchanged: isCount,
    failed: listOf(shape({ file: isText, reason: isText })),
  }),
});

const UNREADABLE = "the sync script's result could not be read";

function readResult(output: string) {
  let result: unknown;
  try {
    result = JSON.parse(output);
  } catch (cause) {
    throw new Error(UNREADABLE, { cause });
  }
  if (isRecord(result) && result.version !== 1) {
    throw new Error("the sync script and the app are different versions; update both");
  }
  if (!isResult(result)) throw new Error(UNREADABLE);
  return result;
}

const counted = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

export interface SyncResult {
  title: string;
  lines: string[];
  /** Some note or post failed, though the run itself ended. */
  hasFailures: boolean;
}

/** What to show after a run. Throws when the output is not a result, so nothing of it is shown. */
export function describeSync(output: string): SyncResult {
  const { added, posts, stats } = readResult(output);
  const changes = [
    added.length > 0 && `${counted(added.length, "note")} added`,
    stats.updated > 0 && `${counted(stats.updated, "note")} updated`,
    posts.left.length > 0 && `${counted(posts.left.length, "post")} left for /research`,
  ].filter(Boolean);
  const failures = [
    ...stats.failed.map(({ file, reason }) => `${file} (${reason})`),
    ...posts.failed.map(({ folder, reason }) => `${folder} (${reason})`),
  ];
  const lines: string[] = [];
  if (changes.length > 0) lines.push(changes.join(", "));
  if (posts.waiting > 0) {
    const waits = posts.waiting === 1 ? "waits" : "wait";
    lines.push(`Local model is not running: ${counted(posts.waiting, "saved post")} ${waits}`);
  }
  if (failures.length > 0) lines.push(`${counted(failures.length, "item")} failed: ${failures.join("; ")}`);
  const hasFailures = failures.length > 0;
  return {
    title: hasFailures ? "Not everything synced" : "Synced",
    lines: lines.length > 0 ? lines : ["Everything is up to date"],
    hasFailures,
  };
}

export async function syncAll(): Promise<SyncResult> {
  return describeSync(await invoke<string>("sync_all"));
}
