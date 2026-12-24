import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { course, lesson, quiz } from "../../content-schema/test/fixtures";
import { loadContent, workspaceRoot } from "../src/server";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "htw-engine-"));
  roots.push(root);
  const dir = join(root, "content", course.id);
  const folder = join(dir, lesson.id);
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(dir, "course.json"), JSON.stringify(course));
  writeFileSync(join(folder, "lesson.json"), JSON.stringify({ ...lesson, assets: [] }));
  writeFileSync(join(folder, "quiz.json"), JSON.stringify(quiz));
  writeFileSync(join(folder, "vi.mdx"), "# Điện");
  writeFileSync(join(folder, "en.mdx"), "# Electricity");
  return { folder, options: { root, simulationIds: [lesson.simulationId] } };
}

it("hides drafts from navigation, exposes source and quiz for preview", () => {
  const { options } = fixture();
  expect(loadContent(options)).toEqual({ courses: [], lessons: [] });
  const catalog = loadContent({ ...options, includeDrafts: true });
  expect(catalog.courses).toEqual([course]);
  expect(catalog.lessons[0]).toMatchObject({ quiz, translations: { vi: "# Điện", en: "# Electricity" } });
});

it("loads approved lessons by default", () => {
  const { options, folder } = fixture();
  writeFileSync(join(folder, "lesson.json"), JSON.stringify({ ...lesson, assets: [], reviewStatus: "approved",
    sources: [{ title: "Fixture", url: "https://example.org", accessed: "2026-01-01" }] }));
  expect(loadContent(options).lessons).toHaveLength(1);
});

it("aggregates errors before filtering and rejects path traversal", () => {
  const { options, folder } = fixture();
  writeFileSync(join(folder, "lesson.json"), JSON.stringify({ ...lesson, assets: ["assets/../../file"] }));
  writeFileSync(join(folder, "quiz.json"), "{");
  writeFileSync(join(folder, "vi.mdx"), " ");
  expect(() => loadContent(options)).toThrow(/quiz.json[\s\S]*lesson.json[\s\S]*vi.mdx/);
});

it("rejects linked directories before descending into them", () => {
  const { options } = fixture();
  const outside = join(options.root, "outside");
  mkdirSync(outside);
  symlinkSync(outside, join(options.root, "content", "linked"), "junction");
  expect(() => loadContent(options)).toThrow(/linked.*Unexpected link/);
});

it("resolves the same workspace for the web build and package tests", () => {
  const root = workspaceRoot();
  expect(workspaceRoot(join(root, "apps", "web"))).toBe(root);
});

it("checks simulation references even for hidden drafts", () => {
  const { options } = fixture();
  expect(() => loadContent({ ...options, simulationIds: [] })).toThrow(/simulationId.*allowlist/);
});
