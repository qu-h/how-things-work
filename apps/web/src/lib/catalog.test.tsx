import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { readContentTree } from "@htw/learning-engine/server";
import { availableContent, catalog } from "./catalog";
import { renderTheory } from "./theory";
import { generateStaticParams } from "../app/[locale]/lessons/[lessonId]/page";

afterEach(() => vi.unstubAllEnvs());

it("omits reserved lessons and incomplete translations without losing the next lesson", () => {
  const tree = readContentTree();
  const ohm = tree.lessons.find(l => l.manifest.filePath.includes("ohms-law"))!;
  const course = tree.courses.find(c => c.filePath.includes("electronics"))!;
  const title = { vi: "Điện tử", en: "Electronics" };
  const input = {
    ...tree,
    courses: [{ ...course, data: {
      ...(course.data as object),
      modules: [{ id: "fundamentals", title, lessonIds: ["reserved", "ohms-law"] }],
    } }],
    lessons: [{ ...ohm, manifest: { ...ohm.manifest, data: { ...(ohm.manifest.data as object), order: 2 } } }],
  };
  const result = availableContent(input);
  expect(result.lessons[0]?.manifest.data).toMatchObject({ order: 1 });
  expect(result.courses[0]?.data).toMatchObject({ modules: [{ lessonIds: ["ohms-law"] }] });
  expect(availableContent({ ...input, lessons: [{ ...ohm, translations: {} }] }).courses).toEqual([]);
});

it("exports all visible slugs and compiles both local translations", async () => {
  vi.stubEnv("HTW_PREVIEW_DRAFTS", "true");
  const { lessons } = catalog();
  // Each call reads the whole content tree, so ask once.
  const params = generateStaticParams();
  expect(params).toContainEqual({ lessonId: "ohms-law" });
  for (const { manifest, translations } of lessons) {
    expect(params).toContainEqual({ lessonId: manifest.slug });
    for (const source of Object.values(translations)) {
      expect(renderToStaticMarkup(await renderTheory(source))).toContain("<article");
    }
  }
  vi.stubEnv("HTW_PREVIEW_DRAFTS", "false");
  expect(catalog().lessons.every(l => l.manifest.reviewStatus !== "draft")).toBe(true);
}, 60_000);

it("renders GFM and math while rejecting code", async () => {
  const html = renderToStaticMarkup(await renderTheory("~~old~~ and $x^2$"));
  expect(html).toContain("<del>old</del>");
  expect(html).toContain("katex");
  await expect(renderTheory("{1 + 2}")).rejects.toThrow("Embedded MDX");
});
