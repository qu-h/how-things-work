"use client";

import { recordProgress } from "@htw/learning-engine";
import dynamic from "next/dynamic";
import type { StepPlayerProps } from "@htw/renderer-graph/step-player";
import { themeConfig } from "@htw/ui";
import { updateProgress, useProgress } from "../lib/use-progress";

const players = {
  "system-design": dynamic<StepPlayerProps>(() => import("@htw/renderer-graph/designed-to-scale"), { ssr: false }),
  security: dynamic<StepPlayerProps>(() => import("@htw/renderer-graph/well-kept-secrets"), { ssr: false }),
};

function visit(id: string, stepId: string, last: boolean) {
  updateProgress(p => recordProgress(p, id, { stepId, completed: last || !!p.lessons[id]?.completed }));
}

function setDark(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try { localStorage.setItem(themeConfig.storageKey, dark ? "dark" : "light"); } catch { /* Keep it for this page. */ }
}

type Props = Omit<StepPlayerProps, "progress" | "onVisit" | "onDark"> & { course: keyof typeof players };

export function StepLesson({ course, ...props }: Props) {
  const Player = players[course];
  return <Player {...props} progress={useProgress().lessons} onVisit={visit} onDark={setDark} />;
}
