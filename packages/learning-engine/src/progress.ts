import { idSchema } from "@htw/content-schema";

export interface LessonProgress {
  stepId: string;
  completed: boolean;
}

export interface Progress {
  schemaVersion: 1;
  lessons: Record<string, LessonProgress>;
  bookmarks: string[];
}

export function emptyProgress(): Progress {
  return { schemaVersion: 1, lessons: {}, bookmarks: [] };
}

export function recordProgress(progress: Progress, id: string, entry: LessonProgress): Progress {
  return { ...progress, lessons: { ...progress.lessons, [id]: { ...entry } } };
}

export function toggleBookmark(progress: Progress, id: string): Progress {
  const bookmarks = progress.bookmarks.includes(id)
    ? progress.bookmarks.filter(key => key !== id) : [...progress.bookmarks, id];
  return { ...progress, bookmarks };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const validId = (value: unknown): value is string => idSchema.safeParse(value).success;

// Add explicit conversions for older versions here before reading the current shape.
export function migrateProgress(data: unknown): Progress | undefined {
  if (!isRecord(data) || data.schemaVersion !== 1 || !isRecord(data.lessons)
    || !Array.isArray(data.bookmarks) || !data.bookmarks.every(validId)) return;
  const result = emptyProgress();
  for (const [id, entry] of Object.entries(data.lessons)) {
    if (!validId(id) || !isRecord(entry) || !validId(entry.stepId) || typeof entry.completed !== "boolean") return;
    result.lessons[id] = { stepId: entry.stepId, completed: entry.completed };
  }
  result.bookmarks = [...new Set(data.bookmarks)];
  return result;
}
