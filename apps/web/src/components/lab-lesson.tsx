"use client";

import { recordProgress } from "@htw/learning-engine";
import type { LabProps } from "@htw/renderer-3d/labs";
import dynamic from "next/dynamic";
import { updateProgress, useProgress } from "../lib/use-progress";

const labs = {
  electronics: dynamic<LabProps>(() => import("@htw/renderer-3d/labs/electronics-101"), { ssr: false }),
  arduino: dynamic<LabProps>(() => import("@htw/renderer-3d/labs/learn-arduino"), { ssr: false }),
};

function visit(id: string, stepId: string) {
  updateProgress(p => recordProgress(p, id, { stepId, completed: !!p.lessons[id]?.completed }));
}

type Props = Omit<LabProps, "progress" | "onVisit" | "onComplete"> & { course: keyof typeof labs };

export function LabLesson({ course, ...props }: Props) {
  const Player = labs[course];
  const { steps } = props;
  function complete(completed: Record<string, boolean>) {
    updateProgress(p => Object.entries(completed).reduce((next, [id, done]) =>
      done === !!next.lessons[id]?.completed ? next
        : recordProgress(next, id, { stepId: next.lessons[id]?.stepId ?? steps[id]![0]!, completed: done }), p));
  }
  return <Player {...props} progress={useProgress().lessons} onVisit={visit} onComplete={complete} />;
}
