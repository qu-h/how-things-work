import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { engine as scaleEngine } from "../designed-to-scale/generated/engine.js";
import * as scale from "../designed-to-scale/generated/loaders.js";
import { scaleLessonIds } from "../designed-to-scale/lesson-ids";
import { engine as secretsEngine } from "../well-kept-secrets/generated/engine.js";
import * as secrets from "../well-kept-secrets/generated/loaders.js";
import { secretsLessonIds } from "../well-kept-secrets/lesson-ids";

const root = fileURLToPath(new URL("../", import.meta.url));
const content = fileURLToPath(new URL("../../../../content/", import.meta.url));
const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));

describe.each([
  { name: "designed-to-scale", course: "system-design", engine: scaleEngine, ...scale, ids: scaleLessonIds, count: 40, steps: 445 },
  { name: "well-kept-secrets", course: "security", engine: secretsEngine, ...secrets, ids: secretsLessonIds, count: 80, steps: 934 },
])("$name", ({ name, course, engine, lessonLoaders, viLoaders, ids, count, steps }) => {
  const ui = read(`${root}${name}/generated/vi/ui.json`);

  test("the outline, loaders and allowlist name the same lessons", () => {
    expect(ids).toHaveLength(count);
    expect(engine.courseLessons.map(lesson => lesson.id).sort()).toEqual([...ids].sort());
    expect(Object.keys(lessonLoaders)).toEqual(ids);
  });

  test("no step of the source is lost", async () => {
    const lessons = await Promise.all(ids.map(id => lessonLoaders[id]!()));
    expect(lessons.reduce((sum, lesson) => sum + lesson.default.steps.length, 0)).toBe(steps);
  });

  test.each(ids)("%s matches its manifest and is fully translated", async id => {
    const lesson = (await lessonLoaders[id]!()).default;
    const vi = (await viLoaders[id]!()).default;
    const file = `${content}${course}/${id}/lesson.json`;
    expect(existsSync(file)).toBe(true);
    const manifest = read(file);
    expect(lesson.id).toBe(id);
    expect(manifest.steps).toHaveLength(lesson.steps.length);
    expect(manifest.title).toEqual({ en: lesson.title, vi: vi[lesson.title] ?? ui[lesson.title] });
    for (const key of lesson.metrics) expect(engine.metrics[key]).toBeDefined();
    for (const step of lesson.steps) expect(engine.chapters[step.chapter]).toBeDefined();
    const missing: string[] = [];
    engine.translateLesson(lesson, text => {
      if (text.trim() && !vi[text] && !ui[text]) missing.push(text);
      return text;
    });
    expect(missing).toEqual([]);
  });
});
