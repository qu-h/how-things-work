"use client";

import { useEffect, useRef, useState } from "react";
import { createLab, type LabEnvironment, type Locale } from "./environment";

/** Where a source lesson lives on this site. Two source lessons can share one page; `part` tells them apart. */
export interface LabLesson { source: string; lesson: string; part?: string }

export interface LabProps {
  locale: Locale;
  lessonId: string;
  /** First step id of every lesson, for saved progress. */
  steps: Record<string, string[]>;
  progress: Record<string, { stepId: string; completed: boolean }>;
  onVisit(lessonId: string, stepId: string): void;
  onComplete(completed: Record<string, boolean>): void;
}

export interface LabDefinition {
  id: string;
  rootClass: string;
  markup: string;
  lessons: readonly LabLesson[];
  mount(env: LabEnvironment): void;
  dictionary(): Promise<{ default: Record<string, string> }>;
  /** The lab loads its dictionary itself, as a module. */
  lazyDictionary: boolean;
}

export function Lab({ definition, ...props }: LabProps & { definition: LabDefinition }) {
  const { locale, lessonId } = props;
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  const [failed, setFailed] = useState(false);
  useEffect(() => { latest.current = props; });

  useEffect(() => {
    const host = root.current!;
    const { lessons } = definition;
    const now = () => latest.current;
    const key = `htw.lab.${definition.id}.done`;
    const href = (item: LabLesson, language: Locale = locale) =>
      `/${language}/lessons/${item.lesson}/${item.part ? `?part=${item.part}` : ""}`;
    const place = () => {
      const url = new URL(window.location.href);
      const id = url.pathname.split("/").filter(Boolean).at(-1);
      const here = lessons.filter(item => item.lesson === id);
      return here.find(item => item.part === (url.searchParams.get("part") ?? undefined)) ?? here[0]
        ?? lessons.find(item => item.lesson === lessonId)!;
    };
    function own(): string[] {
      try { return JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { return []; }
    }
    let current = place();
    let lab: ReturnType<typeof createLab> | undefined;
    let cancelled = false;
    const visit = (item: LabLesson) => now().onVisit(item.lesson, now().steps[item.lesson]![0]!);

    (locale === "vi" ? definition.dictionary().then(module => module.default) : Promise.resolve({})).then(dictionary => {
      if (cancelled) return;
      host.dataset.lab = host.className;
      host.classList.add("is-loading", "has-fonts");
      host.lang = locale;
      host.innerHTML = definition.markup.replace("%HOME%", `/${locale}/`);
      lab = createLab(host, {
        locale, lessonId: current.source, dictionary,
        done() {
          const saved = own();
          return lessons.filter(item => saved.includes(item.source) || now().progress[item.lesson]?.completed).map(item => item.source);
        },
        onDone(ids) {
          try { localStorage.setItem(key, JSON.stringify(ids)); } catch { /* Progress below still counts. */ }
          now().onComplete(Object.fromEntries(lessons.map(({ lesson }) =>
            [lesson, lessons.filter(item => item.lesson === lesson).every(item => ids.includes(item.source))])));
        },
        onLesson(source) {
          const next = lessons.find(item => item.source === source);
          if (!next || next === current) return;
          current = next;
          if (place() !== next) window.history.pushState(null, "", href(next));
          visit(next);
        },
        setLanguage(language) { if (language !== locale) window.location.assign(href(current, language)); },
      }, definition.lazyDictionary);
      definition.mount(lab.environment);
      visit(current);
    }).catch(error => { console.error(error); if (!cancelled) setFailed(true); });

    const back = () => { const to = place(); if (to !== current) lab?.select(to.source); };
    window.addEventListener("popstate", back);
    return () => { cancelled = true; window.removeEventListener("popstate", back); lab?.destroy(); };
  }, [definition, locale, lessonId]);

  const vi = locale === "vi";
  return <>
    {failed && <p role="alert" className="p-4">{vi ? "Không tải được bài học. Hãy tải lại trang." : "The lesson could not be loaded. Reload the page."}</p>}
    <div ref={root} className={`lab ${definition.rootClass}`} />
  </>;
}
