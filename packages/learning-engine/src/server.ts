import { existsSync, lstatSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  cheatsheetSchema, courseManifestSchema, lessonManifestSchema, quizSchema, validateContent,
  type ContentDocument, type ContentIssue, type LessonContent, type Locale,
} from "@htw/content-schema";
import type { Catalog } from "./catalog";

// Build tools can bundle this module outside its source directory.
export function workspaceRoot(start = process.cwd()): string {
  let dir = start;
  while (!existsSync(join(dir, "pnpm-workspace.yaml"))) {
    const parent = dirname(dir);
    if (parent === dir) throw Error("Cannot find pnpm-workspace.yaml. Run from the workspace.");
    dir = parent;
  }
  return dir;
}

export interface ContentOptions {
  simulationIds: Iterable<string | undefined>;
  includeDrafts?: boolean;
  /** Trusted workspace root, for fixture trees and build tools only. */
  root?: string;
}

export class ContentError extends Error {
  constructor(readonly issues: ContentIssue[]) {
    super(issues.map(formatIssue).join("\n"));
  }
}

export function formatIssue(issue: ContentIssue) {
  const field = issue.fieldPath.length ? " [" + issue.fieldPath.join(".") + "]" : "";
  return issue.filePath + field + ": " + issue.message + " Fix: " + issue.fixHint;
}

// Walk directory entries only. Never interpolate content IDs into file paths.
export function readContentTree(root = workspaceRoot()) {
  const issues: ContentIssue[] = [];
  const cheatsheets: ContentDocument[] = [];
  const courses: ContentDocument[] = [];
  const lessons: LessonContent[] = [];
  function problem(filePath: string, message: string, fixHint: string) {
    issues.push({ filePath, message, fixHint, code: "invalid-schema", fieldPath: [] });
  }
  function entries(dir: string) {
    try {
      if (!lstatSync(dir).isDirectory()) throw new Error();
      return readdirSync(dir, { withFileTypes: true }).filter(entry => {
        if (!entry.isSymbolicLink()) return true;
        problem(join(dir, entry.name), "Unexpected link.", "Use a regular file or directory.");
        return false;
      });
    } catch {
      problem(dir, "Cannot read directory.", "Provide a readable content directory without links.");
      return [];
    }
  }
  function read(filePath: string) {
    try {
      if (!lstatSync(filePath).isFile()) throw new Error();
      return readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    } catch {
      problem(filePath, "Cannot read file.", "Provide a readable regular file.");
      return "";
    }
  }
  function json(filePath: string): ContentDocument {
    const source = read(filePath);
    try {
      return { filePath, data: JSON.parse(source) };
    } catch {
      problem(filePath, "Invalid JSON.", "Check JSON syntax and UTF-8 encoding.");
      return { filePath, data: null };
    }
  }
  const base = join(root, "content");
  for (const course of entries(base)) {
    // content/ is also a workspace package, so pnpm links its dependencies here.
    if (!course.isDirectory() || course.name === "node_modules") continue;
    const dir = join(base, course.name);
    const files = entries(dir);
    if (files.some(f => f.name === "course.json")) {
      const document = json(join(dir, "course.json"));
      courses.push(document);
      const parsed = courseManifestSchema.safeParse(document.data);
      if (parsed.success && parsed.data.id !== course.name) {
        problem(document.filePath, "Course directory does not match ID.", "Use content/<courseId>/.");
      }
    }
    for (const lesson of files) {
      if (!lesson.isDirectory()) continue;
      const folder = join(dir, lesson.name);
      if (lesson.name === "cheatsheets") {
        for (const file of entries(folder)) {
          if (!file.name.endsWith(".json")) continue;
          const document = json(join(folder, file.name));
          cheatsheets.push(document);
          const parsed = cheatsheetSchema.safeParse(document.data);
          if (parsed.success && (parsed.data.courseId !== course.name || parsed.data.id + ".json" !== file.name)) {
            problem(document.filePath, "Cheatsheet path does not match IDs.", "Use content/<courseId>/cheatsheets/<id>.json.");
          }
        }
        continue;
      }
      const names = new Set(entries(folder).map(f => f.name));
      if (![...names].some(name => !name.startsWith("."))) continue;
      const manifest = json(join(folder, "lesson.json"));
      const translations: Partial<Record<Locale, string>> = {};
      for (const locale of ["vi", "en"] as const) {
        const name = locale + ".mdx";
        if (names.has(name)) translations[locale] = read(join(folder, name));
      }
      const quiz = names.has("quiz.json") ? json(join(folder, "quiz.json")) : undefined;
      lessons.push({ manifest, translations, quiz });
      const parsed = lessonManifestSchema.safeParse(manifest.data);
      if (parsed.success && (parsed.data.courseId !== course.name || parsed.data.id !== lesson.name)) {
        problem(manifest.filePath, "Lesson directory does not match IDs.", "Use content/<courseId>/<id>/.");
      }
    }
  }
  return { courses, lessons, issues, ...(cheatsheets.length ? { cheatsheets } : {}) };
}

export type ContentTree = ReturnType<typeof readContentTree>;

export function parseContent(input: ContentTree, { simulationIds, includeDrafts = false }: Omit<ContentOptions, "root">): Catalog {
  const issues = [...input.issues, ...validateContent({ ...input, simulationIds: Array.from(simulationIds).filter(id => id !== undefined) })];
  if (issues.length) throw new ContentError(issues);

  const lessons = input.lessons.map(entry => ({
    manifest: { kind: "lesson" as const, ...lessonManifestSchema.parse(entry.manifest.data) },
    quiz: quizSchema.parse(entry.quiz?.data),
    translations: entry.translations as Record<Locale, string>,
  })).filter(({ manifest }) => includeDrafts || manifest.reviewStatus !== "draft");
  const cheatsheets = (input.cheatsheets ?? []).map(doc => cheatsheetSchema.parse(doc.data))
    .filter(sheet => includeDrafts || sheet.reviewStatus !== "draft");
  const visible = new Set(lessons.map(entry => entry.manifest.id));
  const courses = input.courses.map(doc => {
    const course = courseManifestSchema.parse(doc.data);
    return {
      ...course,
      modules: course.modules.map(module => ({
        ...module, lessonIds: module.lessonIds.filter(id => visible.has(id)),
      })).filter(module => module.lessonIds.length),
    };
  }).filter(course => course.modules.length || cheatsheets.some(sheet => sheet.courseId === course.id));
  return { courses, lessons, ...(cheatsheets.length ? { cheatsheets } : {}) };
}

export function loadContent({ root, ...options }: ContentOptions): Catalog {
  return parseContent(readContentTree(root), options);
}
