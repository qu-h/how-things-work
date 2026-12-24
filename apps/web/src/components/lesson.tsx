"use client";

import {
  initialLessonState, recordProgress, toggleBookmark, transitionLesson,
  type LessonManifest, type Locale, type Quiz, type LessonAction, type PracticeType,
} from "@htw/learning-engine";
import type { ParameterValues } from "@htw/simulation-engine";
import { Button } from "@htw/ui";
import { PracticeLabel } from "@/components/practice-label";
import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { updateProgress, useProgress } from "../lib/use-progress";
import { LessonWorkspace } from "./lesson-workspace";
import { Parameters } from "./parameters";
import { LessonQuiz, type Answers } from "./quiz";
import { SimulationSlot } from "./simulation-slot";

type Item = { id: string; slug: string; title: string; practiceType?: PracticeType };
type Props = {
  locale: Locale; manifest: LessonManifest; quiz: Quiz; children: ReactNode;
  outline: { id: string; title: string; lessons: Item[] }[];
  prerequisites: Item[];
  neighbors: { previous?: string; next?: string };
};

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

function subscribeStep(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener("lesson-step", listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener("lesson-step", listener);
  };
}

export function Lesson({ locale, manifest, quiz, children, outline, prerequisites, neighbors }: Props) {
  const vi = locale === "vi";
  const { id, steps } = manifest;
  const simulationId = manifest.practiceType === "quiz" ? undefined : manifest.simulationId;
  const progress = useProgress();
  const completed = !!progress.lessons[id]?.completed;
  const saved = progress.bookmarks.includes(id);
  const linkedStep = useSyncExternalStore(subscribeStep,
    () => new URLSearchParams(window.location.search).get("step"), () => null);
  const resume = linkedStep && steps.includes(linkedStep) ? linkedStep : progress.lessons[id]?.stepId;
  const [parameters, setParameters] = useState(() => initialLessonState(manifest).parameters);
  const state = { parameters, stepId: resume && steps.includes(resume) ? resume : steps[0]! };
  const step = steps.indexOf(state.stepId);
  const [answers, setAnswers] = useState<Answers>({});
  const [failed, setFailed] = useState(false);
  // The v1 engine strips unknown fields. Keep scores versioned independently.
  const scoreKey = `htw.progress.quiz.v1.${id}.${manifest.contentVersion}`;
  const lastScore = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(scoreKey); } catch { return null; }
  }, () => null);

  function record(stepId: string, done: boolean) {
    if (!updateProgress(p => recordProgress(p, id, { stepId, completed: done }))) setFailed(true);
  }
  function dispatch(action: LessonAction) {
    const next = transitionLesson(manifest, state, action);
    setParameters(next.parameters);
    if (next.stepId !== state.stepId) {
      const url = new URL(window.location.href);
      url.searchParams.set("step", next.stepId);
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event("lesson-step"));
      record(next.stepId, completed);
    }
  }
  const change = (patch: ParameterValues) => dispatch({ type: "parameters", patch });
  const outlineLabel = vi ? "Danh mục bài học" : "Course outline";
  const items = outline.flatMap(m => m.lessons);
  function link(item: Item, prefix = "") {
    return <Link href={`/${locale}/lessons/${item.slug}/`} aria-current={item.id === id ? "page" : undefined}
      className="block min-h-11 rounded-lg p-2 text-accent hover:underline aria-[current=page]:bg-tint aria-[current=page]:font-bold">
      {prefix}{item.title} <PracticeLabel type={item.practiceType} locale={locale} /> {progress.lessons[item.id]?.completed && <span aria-label={vi ? "Đã hoàn thành" : "Completed"}>✓</span>}
    </Link>;
  }
  const previous = items.find(item => item.id === neighbors.previous);
  const next = items.find(item => item.id === neighbors.next);
  const overview = <div className="space-y-3">
    <p>{manifest.estimatedMinutes} {vi ? "phút" : "min"}</p>
    <h3 className="font-bold">{vi ? "Mục tiêu học tập" : "Learning objectives"}</h3>
    <ul className="list-disc space-y-2 pl-5">{manifest.learningObjectives.map(o =>
      <li key={o.id}>{o.text[locale]}</li>)}</ul>
    <h3 className="font-bold">{vi ? "Kiến thức cần có" : "Prerequisites"}</h3>
    {manifest.prerequisites.length ? manifest.prerequisites.map(key => {
      const item = prerequisites.find(p => p.id === key);
      return <div key={key}>{item ? link(item) : key}</div>;
    }) : <p>{vi ? "Không yêu cầu bài học trước." : "No prior lessons required."}</p>}
  </div>;

  return <>
    <div className="mb-5 flex flex-wrap gap-2">
      <Button variant="outline" aria-pressed={saved} onClick={() => {
        if (!updateProgress(p => toggleBookmark(p, id))) setFailed(true);
      }}>{saved ? (vi ? "★ Đã lưu" : "★ Bookmarked") : (vi ? "☆ Lưu bài" : "☆ Bookmark")}</Button>
      <Button aria-pressed={completed} onClick={() => record(state.stepId, !completed)}>
        {completed ? (vi ? "✓ Đã hoàn thành" : "✓ Completed") : (vi ? "Đánh dấu hoàn thành" : "Mark complete")}
      </Button>
    </div>
    {failed && <p role="alert">{vi ? "Không thể lưu tiến độ trên thiết bị này." : "Could not save progress on this device."}</p>}
    <LessonWorkspace outlineLabel={outlineLabel} closeLabel={vi ? "Đóng danh mục" : "Close outline"}
      panelsLabel={vi ? "Nội dung bài học" : "Lesson resources"}
      outline={<nav aria-label={outlineLabel}>{outline.map(m => <section key={m.id}>
        <h3 className="my-2 text-muted">{m.title}</h3>
        <ol>{m.lessons.map(item => <li key={item.id}>{link(item)}</li>)}</ol>
      </section>)}</nav>}
      simulation={simulationId && <section aria-labelledby="simulation-title" className="min-w-0 overflow-x-auto rounded-2xl border border-line bg-surface p-4">
        <h2 id="simulation-title" className="mb-4 text-xl font-bold">{vi ? "Mô phỏng" : "Simulation"}</h2>
        <SimulationSlot id={simulationId} locale={locale} {...state} onParametersChange={change}
          description={manifest.learningObjectives.map(o => o.text[locale]).join(" ")} />
      </section>}
      tabs={[
        { id: "overview", label: vi ? "Tổng quan" : "Overview", content: simulationId ? overview : children },
        ...(simulationId ? [{ id: "theory", label: manifest.kind === "practice"
          ? (vi ? "Tình huống" : "Scenario") : (vi ? "Lý thuyết" : "Theory"), content: children },
        { id: "controls", label: vi ? "Điều khiển" : "Controls", content: <div className="space-y-4">
          <Parameters manifest={manifest} state={state} locale={locale} change={change} />
          <p role="status">{vi ? "Bước" : "Step"} {step + 1}/{steps.length}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={step === 0} onClick={() => dispatch({ type: "previous" })}>{vi ? "Bước trước" : "Previous step"}</Button>
            <Button disabled={step === steps.length - 1} onClick={() => dispatch({ type: "next" })}>{vi ? "Bước sau" : "Next step"}</Button>
            <Button variant="ghost" onClick={() => dispatch({ type: "reset" })}>{vi ? "Đặt lại" : "Reset"}</Button>
          </div>
        </div> }] : []),
        { id: "quiz", label: vi ? "Câu hỏi" : "Quiz", content: <>
          {!Object.keys(answers).length && lastScore !== null && <p>{vi ? "Điểm đã lưu" : "Saved score"} · {lastScore}/{quiz.questions.length}</p>}
          <LessonQuiz quiz={quiz} locale={locale} answers={answers} onAnswer={(values, score) => {
            setAnswers(values);
            try { localStorage.setItem(scoreKey, String(score)); } catch { setFailed(true); }
            record(state.stepId, completed || score === quiz.questions.length);
          }} />
        </> },
      ]} />
    <nav className="mt-6 flex flex-wrap justify-between gap-3" aria-label={vi ? "Chuyển bài" : "Lesson navigation"}>
      {previous && link(previous, vi ? "← Bài trước · " : "← Previous · ")}
      {next && link(next, vi ? "Bài sau → " : "Next → ")}
    </nav>
  </>;
}
