import { emptyProgress, migrateProgress, type Progress } from "./progress";

export const progressKey = "htw.progress";
type Store = Pick<Storage, "getItem" | "setItem">;

function parse(raw: string | null): unknown {
  try { return raw && JSON.parse(raw); } catch { return undefined; }
}

export function loadProgress(store?: Store): Progress {
  try {
    return migrateProgress(parse((store ?? window.localStorage).getItem(progressKey))) ?? emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress: Progress, store?: Store): boolean {
  try {
    const target = store ?? window.localStorage;
    const previous = parse(target.getItem(progressKey));
    if (previous && typeof previous === "object" && "schemaVersion" in previous && previous.schemaVersion !== 1) {
      return false;
    }
    const clean = migrateProgress(progress);
    if (!clean) return false;
    target.setItem(progressKey, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}
