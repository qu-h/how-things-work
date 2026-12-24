import { useSyncExternalStore } from "react";
import { emptyProgress, loadProgress, saveProgress, type Progress } from "@htw/learning-engine";

const initial = emptyProgress();
let snapshot: Progress | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  function refresh() {
    snapshot = loadProgress();
    listener();
  }
  window.addEventListener("storage", refresh);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", refresh);
  };
}

export function useProgress() {
  return useSyncExternalStore(subscribe, () => snapshot ??= loadProgress(), () => initial);
}

export function updateProgress(change: (previous: Progress) => Progress) {
  snapshot = change(snapshot ?? loadProgress());
  const saved = saveProgress(snapshot);
  listeners.forEach(listener => listener());
  return saved;
}
