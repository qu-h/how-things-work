import { expect, it } from "vitest";
import { exportFiles, importFiles, inspect, restore, template } from "./files";

it("round trips all four files including literal MDX", () => {
  const files = { ...template(), "vi.mdx": "# Điện\n<script>alert(1)</script>\n{run()}" };
  expect(importFiles(exportFiles(files).reverse())).toEqual(files);
  expect(() => importFiles(exportFiles(files).slice(1))).toThrow();
});

it("reports the parameter path and blocks an invalid manifest", () => {
  const files = template();
  files["lesson.json"] = files["lesson.json"].replace('"default": false', '"default": 1');
  expect(inspect(files, "vi").errors.join()).toContain("parameters.0.default");
  expect(() => exportFiles(files)).toThrow();
});

it("cannot export approval and downgrades approved imports", () => {
  const files = template();
  files["lesson.json"] = files["lesson.json"].replace('"draft"', '"approved"');
  expect(() => exportFiles(files)).toThrow("human reviewer");
  expect(importFiles(Object.entries(files))).toEqual(template());
});

it("restores unfinished text only from a known version", () => {
  const queue = { active: 0, drafts: [{ ...template(), "quiz.json": "{" }] };
  expect(restore(JSON.stringify({ version: 1, ...queue }))).toEqual(queue);
  expect(() => restore(JSON.stringify({ version: 2, ...queue }))).toThrow();
});
