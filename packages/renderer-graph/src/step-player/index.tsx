"use client";

import { useEffect, useRef, useState } from "react";
import { createPlayer } from "./player";
import type { Links, Locale, StepCourse } from "./types";
import "./embed.css";

export interface StepPlayerProps {
  locale: Locale;
  lessonId: string;
  /** Step ids of every lesson in the player, in order. */
  steps: Record<string, string[]>;
  links: Links;
  /** Saved position and completion per lesson. */
  progress: Record<string, { stepId: string; completed: boolean }>;
  onVisit(lessonId: string, stepId: string, last: boolean): void;
  onDark(dark: boolean): void;
}

type Player = NonNullable<Awaited<ReturnType<typeof createPlayer>>>;

/** Lesson player of the recovered step-by-step courses. Lessons change in place, so the URL is kept in sync here. */
export function StepPlayer(props: StepPlayerProps & { course: StepCourse }) {
  const { locale, lessonId, progress, course } = props;
  const root = useRef<HTMLDivElement>(null);
  const player = useRef<Player>(null);
  const latest = useRef(props);
  const [failed, setFailed] = useState(false);

  useEffect(() => { latest.current = props; });
  useEffect(() => player.current?.refreshProgress(), [progress]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const now = () => latest.current;
    const href = (id: string, step: number, language: Locale = locale) =>
      `/${language}/lessons/${id}/${step ? `?step=${now().steps[id]?.[step] ?? ""}` : ""}`;
    function place() {
      const url = new URL(window.location.href);
      const id = url.pathname.split("/").filter(Boolean).at(-1) ?? "";
      const known = now().steps[id];
      return known ? { id, step: Math.max(0, known.indexOf(url.searchParams.get("step") ?? "")) } : { id: lessonId, step: 0 };
    }
    async function open(id: string, step: number) {
      try {
        await player.current?.show(id, step);
        const known = now().steps[id]!;
        if (!signal.aborted) now().onVisit(id, known[step]!, step === known.length - 1);
      } catch { if (!signal.aborted) setFailed(true); }
    }
    createPlayer(root.current!, course, {
      locale, links: now().links, href,
      navigate(id, step) {
        window.history.pushState(null, "", href(id, step));
        void open(id, step);
      },
      done: () => new Set(Object.entries(now().progress).filter(([, item]) => item.completed).map(([id]) => id)),
      recent: () => Object.entries(now().progress).reverse().flatMap(([id, item]) => {
        const step = now().steps[id]?.indexOf(item.stepId) ?? -1;
        return step < 0 ? [] : [{ lessonId: id, step }];
      }),
      setDark: dark => now().onDark(dark),
    }, signal).then(created => {
      if (!created) return;
      player.current = created;
      const { id, step } = place();
      void open(id, step);
      window.addEventListener("popstate", () => { const to = place(); void open(to.id, to.step); }, { signal });
    }, () => { if (!signal.aborted) setFailed(true); });
    return () => { player.current = null; controller.abort(); };
  }, [locale, lessonId, course]);

  const vi = locale === "vi";
  return <>
    {failed && <p role="alert" className="p-4">{vi ? "Không tải được bài học. Hãy tải lại trang." : "The lesson could not be loaded. Reload the page."}</p>}
    <div ref={root} className={`step-player ${course.rootClass}`}>
      <p role="status" className="step-player__loading">{vi ? "Đang tải bài học…" : "Loading the lesson…"}</p>
    </div>
  </>;
}
