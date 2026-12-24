import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { expect, it, onTestFinished } from "vitest";
import { readContentTree, workspaceRoot } from "@htw/learning-engine/server";
import { checkLesson } from "../src/conversion";
import { checkMdx } from "../src/conversion-mdx";
import { validateRepository } from "../src/run";

const original = "https://electronics-101-six.vercel.app/closed-loop";
const folder = "content/electronics/closed-loop";
function reference(file: string) {
  return readFileSync(join(workspaceRoot(), folder, file), "utf8");
}

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "htw-conversion-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  function put(path: string, data: unknown) {
    writeFileSync(join(root, path), typeof data === "string" ? data : JSON.stringify(data));
  }
  for (const dir of [folder, "apps/web/src/simulations", "research/conversion"]) {
    mkdirSync(join(root, dir), { recursive: true });
  }
  const row = { courseId: "electronics", lessonId: "closed-loop", sources: [{ url: original }] };
  put("research/conversion/plan.json", { lessons: [row, { ...row, lessonId: "absent" }] });
  put("apps/web/src/simulations/registry.ts", 'const simulationRegistry = {"closed-loop": 1}');
  const title = { vi: "Điện tử", en: "Electronics" };
  put("content/electronics/course.json", { schemaVersion: 1, id: "electronics", slug: "electronics", title,
    modules: [{ id: "basics", title, lessonIds: ["closed-loop"] }] });
  const lesson = JSON.parse(reference("lesson.json"));
  if (!lesson.sources.some((s: { url: string }) => s.url === original)) {
    lesson.sources.push({ title: "Original lesson", url: original, accessed: "2026-12-24" });
  }
  put(folder + "/lesson.json", lesson);
  for (const name of ["vi.mdx", "en.mdx", "quiz.json"]) put(folder + "/" + name, reference(name));
  return { root, put };
}

it("keeps normal validation unchanged, reports warnings and enforces strict conversion", () => {
  const { root, put } = fixture();
  const flags = ["--strict-conversion", "--report-conversion"];
  const clean = validateRepository(root, flags);
  expect(clean.code, clean.message).toBe(0);
  expect(clean.message).toContain("electronics/closed-loop: OK");
  expect(clean.message).not.toContain("absent");
  put(folder + "/en.mdx", reference("en.mdx").replace("## Theory", "## Other"));
  expect(validateRepository(root).code).toBe(0);
  const report = validateRepository(root, ["--report-conversion"]);
  expect(report.code).toBe(0);
  expect(report.message).toContain("1 warnings");
  expect(report.message).toContain("en.mdx: missing ## Theory");
  expect(validateRepository(root, ["--strict-conversion"]).code).toBe(1);
  mkdirSync(join(root, "content/electronics/absent"));
  mkdirSync(join(root, "content/electronics/unplanned"));
  const partial = validateRepository(root, flags);
  expect(partial.message).toContain("electronics/absent\n  - empty lesson folder");
  expect(partial.message).not.toContain("unplanned");
  put("research/conversion/plan.json", "{}");
  expect(validateRepository(root, flags).code).toBe(1);
});

it("checks each objective, draft status, all originals and a separate source", () => {
  const entry = readContentTree(fixture().root).lessons[0]!;
  entry.manifest.data = { steps: [1, 2, 3, 4], reviewStatus: "approved",
    learningObjectives: [{ id: "ok" }], sources: [{ url: original }, { url: original }] };
  entry.quiz!.data = { questions: [{ objectiveIds: [] }, { objectiveIds: ["ok", "unknown"] }] };
  const issues = checkLesson(entry, new Set([original, "https://example.org/other"])).join("\n");
  for (const expected of ["draft", "missing original https://example.org/other", "distinct verification",
    "at least 3", "question 1", "question 2"]) expect(issues).toContain(expected);
  expect(checkLesson(entry, new Set()).join()).toContain("no original URL");
});

it.each(["vi", "en"] as const)("checks all eight headings and only practice list items in %s", locale => {
  const text = reference(locale + ".mdx");
  const titles = text.match(/^## .+$/gm)!;
  expect(titles).toHaveLength(8);
  for (const title of titles) {
    expect(checkMdx(locale, text.replace(title, ""), 4).join()).toContain("missing ##");
  }
  expect(checkMdx(locale, text.replace(/^4\. .+$/m, "") + "\n1. Other", 4).join()).toContain("found 3");
  expect(checkMdx(locale, "", 4).join()).toContain("missing or empty");
});

it("distinguishes terms, code and decomposed accents from untranslated prose", () => {
  const vi = reference("vi.mdx");
  const sample = "\n\nDùng cache, load balancer và pull-up. `<b>`\n~~~html\n<br />\n1. The switch is open\n~~~";
  expect(checkMdx("vi", (vi + sample).normalize("NFD"), 4)).toEqual([]);
  expect(checkMdx("vi", vi + "\n\nClose the switch and observe the current.", 4).join()).toContain("English");
  expect(checkMdx("vi", "Dong dien chay qua den khi mach dien duoc dong kin", 0).join()).toContain("diacritics");
  for (const tag of ["<br />", '<span class="x">', "<b>"]) {
    expect(checkMdx("en", reference("en.mdx") + tag, 4).join()).toContain("raw HTML");
  }
});

it("can report on the live conversion plan even during a partial rollout", () => {
  const result = validateRepository(undefined, ["--report-conversion"]);
  expect(result.message).toContain("electronics/closed-loop");
  expect(result.message).toMatch(/Conversion: \d+ lessons, \d+ warnings/);
});
