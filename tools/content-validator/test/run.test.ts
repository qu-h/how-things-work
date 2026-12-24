import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { registryIds, run, validateRepository } from "../src/run";
import { course, lesson, quiz } from "../../../packages/content-schema/test/fixtures";

it("counts drafts and validates registry membership without modifying the input", () => {
  const tree = {
    courses: [{ filePath: "course.json", data: course }],
    lessons: [{
      manifest: { filePath: "lesson.json", data: lesson },
      translations: { vi: "Bài", en: "Lesson" },
      quiz: { filePath: "quiz.json", data: quiz },
    }],
    issues: [],
  };
  expect(run("export const simulationRegistry = {}", tree).message).toMatch(/lesson.json.*allowlist.*Fix:/);
  expect(run("export const simulationRegistry = {'ohms-law': () => import('view')}", tree))
    .toEqual({ code: 0, message: "Validated 1 courses and 1 lessons." });
  expect(tree.issues).toEqual([]);
});

it("reads only literal keys, ignoring comments, nested keys and executable code", () => {
  const source = `
    throw Error("never execute");
    export const simulationRegistry = {
      // 'ignored': () => import('x'),
      'ohms-law': () => ({ nested: 1 }), dns: () => import('missing')
    } as const satisfies Registry;
  `;
  expect(registryIds(source)).toEqual(["ohms-law", "dns"]);
  const tree = { courses: [], lessons: [], issues: [] };
  expect(run(source, tree).code).toBe(0);
  expect(run("const simulationRegistry = {...other}", tree).code).toBe(1);
});

it("accepts an empty tree and reports a missing reference with path and hint", () => {
  const root = mkdtempSync(join(tmpdir(), "htw-validator-"));
  try {
    const registry = join(root, "apps/web/src/simulations");
    mkdirSync(registry, { recursive: true });
    writeFileSync(join(registry, "registry.ts"), "export const simulationRegistry = {} as const;");
    const course = join(root, "content/course");
    mkdirSync(course, { recursive: true });
    expect(validateRepository(root).code).toBe(0);
    const title = { vi: "Khóa", en: "Course" };
    writeFileSync(join(course, "course.json"), JSON.stringify({ schemaVersion: 1, id: "course",
      slug: "course", title, modules: [{ id: "first", title, lessonIds: ["missing"] }] }));
    const result = validateRepository(root);
    expect(result.code).toBe(1);
    expect(result.message).toMatch(/course.json.*missing.*Fix:/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it("validates the repository content tree against the web registry", () => {
  const result = validateRepository();
  expect(result.code, result.message).toBe(0);
});
