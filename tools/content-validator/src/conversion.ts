import { lstatSync, readFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import type { LessonContent } from "@htw/content-schema";
import type { ContentTree } from "@htw/learning-engine/server";
import { checkMdx } from "./conversion-mdx";

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function urls(value: unknown) {
  return new Set(list(value).map(item => record(item).url)
    .filter((url): url is string => typeof url === "string" && /^https?:\/\//.test(url)));
}

// Inspect raw documents even when schema validation found other errors.
export function checkLesson(entry: LessonContent, originals: Set<string>) {
  const lesson = record(entry.manifest.data);
  const steps = list(lesson.steps).length;
  const issues = (["vi", "en"] as const).flatMap(locale =>
    checkMdx(locale, entry.translations[locale] ?? "", steps, lesson.kind === "practice" ? "practice" : "lesson"));
  if (lesson.reviewStatus !== "draft") issues.push("lesson.json: expected reviewStatus draft");
  const sources = urls(lesson.sources);
  if (!originals.size) issues.push("plan.json: no original URL to verify");
  for (const url of originals) {
    if (!sources.has(url)) issues.push("lesson.json: missing original " + url);
  }
  if (![...sources].some(url => !originals.has(url))) {
    issues.push("lesson.json: add a distinct verification source");
  }
  const objectives = new Set(list(lesson.learningObjectives).map(item => record(item).id));
  const questions = list(record(entry.quiz?.data).questions);
  const minimum = lesson.kind === "practice" && lesson.practiceType === "quiz" ? 1 : 3;
  if (questions.length < minimum) issues.push("quiz.json: expected at least " + minimum + " questions");
  questions.forEach((question, index) => {
    const refs = list(record(question).objectiveIds);
    if (!refs.length || refs.some(id => typeof id !== "string" || !id || !objectives.has(id))) {
      issues.push(`quiz.json: question ${index + 1} must reference valid learningObjectives via objectiveIds`);
    }
  });
  return issues;
}

export function conversionReport(root: string, tree: ContentTree, includeClean: boolean) {
  const path = join(root, "research/conversion/plan.json");
  const plan = record(JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, "")));
  if (!Array.isArray(plan.lessons)) throw Error("Expected lessons array");
  const base = join(root, "content");
  const byFolder = new Map(tree.lessons.map(entry =>
    [relative(base, dirname(entry.manifest.filePath)).split(sep).join("/"), entry]));
  const lines: string[] = [];
  let count = 0;
  let checked = 0;
  for (const row of plan.lessons) {
    const { courseId, lessonId, sources } = record(row);
    for (const id of [courseId, lessonId]) {
      if (typeof id !== "string" || !/^[a-z0-9-]+$/.test(id)) throw Error("Invalid course or lesson ID");
    }
    const key = `${courseId}/${lessonId}`;
    const entry = byFolder.get(key);
    // readContentTree skips empty directories. Never follow a link to inspect one.
    if (!entry && (!lstatSync(join(base, String(courseId)), { throwIfNoEntry: false })?.isDirectory()
      || !lstatSync(join(base, key), { throwIfNoEntry: false })?.isDirectory())) continue;
    const issues = entry ? checkLesson(entry, urls(sources)) : ["empty lesson folder"];
    checked++;
    count += issues.length;
    if (issues.length || includeClean) lines.push(key + (issues.length ? "\n  - " + issues.join("\n  - ") : ": OK"));
  }
  return { count, checked, lines };
}
