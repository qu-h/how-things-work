// @vitest-environment node
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { electronicsLessons } from "./electronics-101/lessons";
import { markup as electronicsMarkup } from "./electronics-101/generated/markup";
import { arduinoLessons } from "./learn-arduino/lessons";
import { markup as arduinoMarkup } from "./learn-arduino/generated/markup";

const here = fileURLToPath(new URL("./", import.meta.url));
const content = fileURLToPath(new URL("../../../../content/", import.meta.url));

describe.each([
  { name: "electronics-101", course: "electronics", lessons: electronicsLessons, markup: electronicsMarkup, count: 68, pages: 66 },
  { name: "learn-arduino", course: "arduino", lessons: arduinoLessons, markup: arduinoMarkup, count: 16, pages: 16 },
])("$name", ({ name, course, lessons, markup, count, pages }) => {
  test("every source lesson has its own address", () => {
    expect(lessons).toHaveLength(count);
    expect(new Set(lessons.map(item => item.source)).size).toBe(count);
    expect(new Set(lessons.map(item => `${item.lesson}?${item.part ?? ""}`)).size).toBe(count);
    expect(new Set(lessons.map(item => item.lesson)).size).toBe(pages);
  });

  test("every address has a manifest", () => {
    const missing = lessons.filter(item => !existsSync(`${content}${course}/${item.lesson}/lesson.json`));
    expect(missing).toEqual([]);
  });

  test("the generated app holds every source lesson and stays inside the page's environment", () => {
    const app = readFileSync(`${here}${name}/generated/app.js`, "utf8");
    for (const { source } of lessons) expect(app).toContain(source);
    expect(app).not.toMatch(/\beval\(|new Function\(|\bfetch\(|XMLHttpRequest/);
  });

  test("translations are filled in and the page uses this site's name", () => {
    const vi = JSON.parse(readFileSync(`${here}${name}/generated/vi.json`, "utf8")) as Record<string, string>;
    expect(Object.keys(vi).length).toBeGreaterThan(100);
    expect(Object.entries(vi).filter(([, text]) => !text.trim())).toEqual([]);
    expect(markup).toContain("How Things Work");
    expect(markup).toContain("%HOME%");
  });
});
